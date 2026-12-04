import { HttpMethod, StatusHandlers } from '@/api/http';
import { supportEmail } from '@/config/api';
import { LoginContext, passwordRules } from '@/auth/login-validations';

/**
 * As requisições do login com o tratamento de cada status HTTP, portadas de presentation/auth/ServerRequests.ts do
 * front web. As mensagens são as mesmas; o cache de status no localStorage do web ficou de fora.
 */
export type LoginStep = 'RequestEmail' | 'ConfirmEmail' | 'RequestPassword' | 'SavePassword' | 'RequestAnswers';

export type LoginRequestName =
    | 'checkEmail'
    | 'confirmEmail'
    | 'requestPassword'
    | 'requestAnswers'
    | 'savePassword'
    | 'sendToken'
    | 'requestUnlockToken'
    | 'requestResendToken';

export interface LoginFlowState {
    step: LoginStep;
    title: string;
    email: string;
    confirmEmail: string;
    context: LoginContext;
    /** a caixa de aviso: erro (vermelha) ou orientação (azul) */
    detailMessage: string;
    detailIsError: boolean;
    /** o motivo de o usuário ter sido trazido a este passo (login aberto em outro lugar, senha bloqueada) */
    reasonMessage: string;
    lockedToken: boolean;
    loading: boolean;
    /** senhas e tokens já recusados neste login: ficam fora do context, que vai inteiro no corpo das requisições */
    wrongAttempts: string[];
}

export interface LoginFlowActions {
    get: () => LoginFlowState;
    patch: (partial: Partial<LoginFlowState>) => void;
    showStep: (step: LoginStep, title?: string, detailMessage?: string, reasonMessage?: string) => void;
    authenticated: (response: any) => void;
}

export interface LoginRequest {
    path: string;
    method: HttpMethod;
    body?: () => unknown;
    handlers: StatusHandlers;
    /** true interrompe antes de ir ao servidor */
    mustInterrupt?: () => boolean;
}

export const buildLoginRequests = (actions: LoginFlowActions): Record<LoginRequestName, LoginRequest> => {
    const { get, patch, showStep } = actions;
    const email = get().email;
    const encodedEmail = encodeURIComponent(email);

    const info = (detailMessage: string) => patch({ detailMessage, detailIsError: false });
    const error = (detailMessage: string) => patch({ detailMessage, detailIsError: true });

    const notifyAboutLoginConflict = () =>
        showStep(
            'SavePassword',
            'Desbloqueie seu login',
            '',
            'Já há um login aberto na sua conta: pode ser que você não tenha saído do sistema no seu último acesso, ou que alguém esteja acessando a sua conta em outro navegador ou dispositivo. Para entrar aqui e encerrar o outro login, crie uma nova senha preenchendo os campos abaixo com o token que enviamos ao seu e-mail.'
        );

    const notifyAboutLockedPassword = () =>
        showStep(
            'SavePassword',
            'Desbloqueie a sua senha',
            '',
            'Devido a tentativas de acessos suspeitos, sua senha foi preventivamente bloqueada. Preencha os campos abaixo para desbloqueá-la.'
        );

    const notifyAboutAlreadySentToken = (response: any) => {
        patch({ lockedToken: false });
        info(`Seu token foi enviado ao e-mail '${email}' no dia ${response.dateItWasSaved} e expirará no dia ${response.expirationDate}.`);
    };

    const requestAlreadySolved = (ticketType: string) => (response: any) =>
        info(
            `A solicitação de ${ticketType} do token para o e-mail '${email}' já foi resolvida na data ${response.dateItWasSaved}, por favor, verifique a caixa de entrada, spam / lixo eletrônico deste e-mail para localizar o e-mail com instruções. Caso a mensagem não tenha chegado, envie-nos um e-mail ao endereço ${supportEmail}  ou se preferir, aguarde até a data ${response.expirationDate} para refazer a sua solicitação de ${ticketType} do token, que reenviaremos o token a este e-mail.`
        );

    const requestAlreadyAsked = (ticketType: string) => (response: any) =>
        info(`A solicitação de ${ticketType} do token para o e-mail '${email}' já foi feita na data ${response.dateItWasSaved}, se necessário, poderá ser refeita na data ${response.expirationDate}`);

    const requestSuccessfullyMade = (ticketType: string, complement = '') => () =>
        info(
            `A solicitação de ${ticketType} do token para o e-mail '${email}' foi efetuada com sucesso, por favor, verifique a caixa de entrada, spam / lixo eletrônico deste e-mail para localizar o token que enviamos.${complement}`
        );

    const notifyAboutWrongPassword = (response: any) => {
        patch({ context: { ...get().context, password: '' } });
        error(`A senha informada está incorreta, você ainda tem direito a ${3 - response.attempts} tentativa(s)`);
    };

    const notifyAboutWrongToken = (response: any) => {
        patch({ context: { ...get().context, token: '' } });
        error(`O token informado está incorreto, você ainda pode tentar mais ${3 - response.attempts} vez(es)`);
    };

    const notifyAboutLoginNotFound = () => showStep('RequestEmail', '', 'O seu login não foi encontrado, por favor, informe um e-mail');

    const notifyAboutInvalidEmail = () => error(`O e-mail '${email}' informado é inválido, por favor, informe um e-mail válido`);

    // 410: o provedor de e-mail suprime o endereço (devolução permanente, endereço inexistente ou denúncia de spam)
    const notifyAboutSuppressedEmail = () =>
        error(
            `O e-mail '${email}' não está recebendo as nossas mensagens (ele devolveu e-mails anteriores, não existe ou os marcou como spam), por isso o token de acesso não chegaria a ele. Por favor, informe outro e-mail ou, se este e-mail voltou a funcionar, escreva para ${supportEmail}.`
        );

    const requestFirstPassword = () => showStep('SavePassword');
    const goTo = (step: LoginStep) => () => showStep(step);
    const lockToken = () => patch({ lockedToken: true });

    const notifyAboutNotLockedToken = () => {
        patch({ lockedToken: false });
        info('O token informado não está bloqueado');
    };

    // campos vazios não vão ao servidor
    const isMissingAnyField = (fieldNames: (keyof LoginContext)[], message: string) => {
        const context = get().context;
        const missing = fieldNames.some((fieldName) => !context[fieldName]);
        if (missing) {
            error(message);
        }
        return missing;
    };

    const registerAttempt = (fieldName: keyof LoginContext) => {
        const attempt = get().context[fieldName] || '';
        patch({ detailMessage: '', wrongAttempts: [...get().wrongAttempts, attempt] });
    };

    const commonEmailStatuses: StatusHandlers = {
        200: goTo('RequestPassword'),
        201: goTo('RequestAnswers'),
        202: requestFirstPassword,
        400: notifyAboutInvalidEmail,
        403: lockToken,
        423: notifyAboutLockedPassword,
    };

    return {
        checkEmail: {
            path: `login/${encodedEmail}/token`,
            method: 'HEAD',
            handlers: {
                ...commonEmailStatuses,
                404: goTo('ConfirmEmail'),
                410: notifyAboutSuppressedEmail,
            },
        },
        confirmEmail: {
            path: `login/${encodedEmail}/token`,
            method: 'POST',
            body: () => ({}),
            handlers: commonEmailStatuses,
        },
        requestPassword: {
            path: `login/${encodedEmail}`,
            method: 'POST',
            body: () => get().context,
            handlers: {
                200: actions.authenticated,
                201: goTo('RequestAnswers'),
                202: requestFirstPassword,
                400: notifyAboutInvalidEmail,
                403: lockToken,
                404: notifyAboutLoginNotFound,
                409: notifyAboutLoginConflict,
                423: notifyAboutLockedPassword,
                427: notifyAboutWrongPassword,
                429: notifyAboutLockedPassword,
            },
            mustInterrupt: () => {
                if (isMissingAnyField(['password'], `Informe a senha, ${passwordRules}`)) {
                    return true;
                }
                registerAttempt('password');
                return false;
            },
        },
        requestAnswers: {
            path: `login/${encodedEmail}/pre-registration`,
            method: 'POST',
            body: () => get().context,
            handlers: {
                200: goTo('RequestPassword'),
                202: requestFirstPassword,
                400: notifyAboutInvalidEmail,
                403: lockToken,
                404: notifyAboutLoginNotFound,
                423: notifyAboutLockedPassword,
            },
        },
        savePassword: {
            path: `login/${encodedEmail}/password`,
            method: 'POST',
            body: () => get().context,
            handlers: {
                200: actions.authenticated,
                201: goTo('RequestAnswers'),
                400: notifyAboutInvalidEmail,
                403: lockToken,
                404: notifyAboutLoginNotFound,
                427: notifyAboutWrongToken,
                429: lockToken,
            },
            mustInterrupt: () => {
                const message = `Preencha a senha, a confirmação de senha e o token recebido por e-mail. A senha ${passwordRules.replace('ela ', '')}`;
                if (isMissingAnyField(['password', 'confirmPassword', 'token'], message)) {
                    return true;
                }
                registerAttempt('token');
                return false;
            },
        },
        sendToken: {
            path: `login/${encodedEmail}/token/language/portuguese`,
            method: 'POST',
            body: () => ({}),
            handlers: {
                200: () =>
                    info(`Seu token está sendo enviado ao e-mail '${email}' nos próximos minutos. Por favor, verifique sua caixa de entrada e sua caixa de spam / lixo eletrônico.`),
                403: lockToken,
                404: notifyAboutLoginNotFound,
                422: () =>
                    error(
                        `o e-mail ${email} nos reportou como spam, sendo assim, não podemos enviar o token, toque em "Reenviar token" para que nosso time de suporte lhe envie este token manualmente`
                    ),
                429: notifyAboutAlreadySentToken,
            },
        },
        requestUnlockToken: {
            path: `login/${encodedEmail}/token/request/unlocking`,
            method: 'POST',
            body: () => ({}),
            handlers: {
                200: requestSuccessfullyMade(
                    'desbloqueio',
                    ' Caso não o encontre, por favor, toque no link de reenvio de token, que reenviaremos o token a este e-mail.'
                ),
                404: notifyAboutNotLockedToken,
                409: requestAlreadyAsked('desbloqueio'),
                429: (response: any) => {
                    patch({ lockedToken: false });
                    requestAlreadySolved('desbloqueio')(response);
                },
            },
        },
        requestResendToken: {
            path: `login/${encodedEmail}/token/request/resending`,
            method: 'POST',
            body: () => ({}),
            handlers: {
                200: requestSuccessfullyMade('reenvio'),
                409: requestAlreadyAsked('reenvio'),
                429: requestAlreadySolved('reenvio'),
            },
        },
    };
};
