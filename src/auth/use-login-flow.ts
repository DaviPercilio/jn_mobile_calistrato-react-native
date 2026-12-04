import { useRef, useState } from 'react';

import { dispatch, request } from '@/api/http';
import { buildLoginRequests, LoginFlowActions, LoginFlowState, LoginRequestName, LoginStep } from '@/auth/login-requests';
import { LoginContext, validateConfirmEmail, validateEmail, validatePassword, validateSavePassword, Validation } from '@/auth/login-validations';
import { session } from '@/auth/session';

/** os títulos de cada passo, como no ModalLogin do web */
export const stepTitles: Record<LoginStep, (email: string) => string> = {
    RequestEmail: () => 'Verificação de e-mail',
    ConfirmEmail: (email) => `Por favor, confirme o e-mail '${email}'`,
    RequestPassword: (email) => `Informe a senha para o login '${email}'`,
    SavePassword: () => 'Criando uma nova senha',
    RequestAnswers: () => 'Informe suas preferências e objetivos',
};

export const stepButtons: Record<LoginStep, { label: string; request: LoginRequestName }> = {
    RequestEmail: { label: 'Avançar', request: 'checkEmail' },
    ConfirmEmail: { label: 'Confirmar', request: 'confirmEmail' },
    RequestPassword: { label: 'Login', request: 'requestPassword' },
    SavePassword: { label: 'Salvar senha', request: 'savePassword' },
    RequestAnswers: { label: 'Enviar', request: 'requestAnswers' },
};

export const defaultAnswers: LoginContext = { channel: 'linkedin', goal: 'jobs' };

const initialState = (email: string): LoginFlowState => ({
    step: 'RequestEmail',
    title: '',
    email,
    confirmEmail: '',
    context: {},
    detailMessage: '',
    detailIsError: false,
    reasonMessage: '',
    lockedToken: false,
    loading: false,
    wrongAttempts: [],
});

/** a validação do passo atual: decide se o botão fica habilitado */
const validateStep = (state: LoginFlowState): Validation => {
    const validations: Record<LoginStep, () => Validation> = {
        RequestEmail: () => validateEmail(state.email),
        ConfirmEmail: () => validateConfirmEmail(state.confirmEmail, state.email),
        RequestPassword: () => validatePassword(state.context, state.wrongAttempts),
        SavePassword: () => validateSavePassword(state.context, state.wrongAttempts),
        RequestAnswers: () => ({ invalid: false, message: '' }),
    };
    return validations[state.step]();
};

/**
 * O estado e as ações do login (o ModalLoginStore do web). onAuthenticated é chamado depois que a sessão foi gravada.
 */
export function useLoginFlow(initialEmail: string, onAuthenticated: () => void) {
    const [state, setState] = useState<LoginFlowState>(() => initialState(initialEmail));
    // as respostas chegam depois de um await: leem sempre o estado mais novo, não o da renderização que as disparou
    const stateRef = useRef(state);

    const get = () => stateRef.current;

    const patch = (partial: Partial<LoginFlowState>) => {
        stateRef.current = { ...stateRef.current, ...partial };
        setState(stateRef.current);
    };

    const run = async (requestName: LoginRequestName) => {
        const loginRequest = buildLoginRequests(actions)[requestName];
        if (loginRequest.mustInterrupt?.() === true) {
            return;
        }
        patch({ loading: true });
        const body = loginRequest.body?.();
        const response = await request('login', loginRequest.path, { method: loginRequest.method, body, withoutSession: true });
        patch({ loading: false });
        dispatch(response, {
            ...loginRequest.handlers,
            otherwise: (_body, status) =>
                patch({
                    detailIsError: true,
                    detailMessage:
                        status === 0
                            ? 'Não foi possível falar com o servidor. Verifique a sua conexão com a internet e tente de novo.'
                            : `O servidor respondeu de um jeito inesperado (status ${status}). Tente de novo em instantes.`,
                }),
        });
    };

    const showStep = (step: LoginStep, title = '', detailMessage = '', reasonMessage = '') => {
        const opening: Partial<LoginFlowState> = {
            step,
            title,
            detailMessage,
            // a mensagem que abre um passo é orientação (azul), não erro
            detailIsError: false,
            reasonMessage,
            context: step === 'RequestAnswers' ? { ...defaultAnswers } : {},
            confirmEmail: '',
            wrongAttempts: [],
            lockedToken: false,
            loading: false,
        };
        if (step === 'ConfirmEmail') {
            opening.detailMessage = `Por favor, confirme o e-mail '${get().email}' para que possamos prosseguir com sua autenticação, ou corrija seu e-mail caso tenha digitado errado`;
            opening.detailIsError = false;
        }
        patch(opening);
        // criar a senha exige o token, que é enviado ao e-mail assim que o passo abre
        if (step === 'SavePassword') {
            run('sendToken');
        }
    };

    const authenticated = async (response: any) => {
        await session.save(response, get().email);
        onAuthenticated();
    };

    const actions: LoginFlowActions = { get, patch, showStep, authenticated };

    /** um campo mudou: guarda o valor e mostra o erro da validação (ou limpa a caixa quando ficou válido) */
    const changeField = (partial: Partial<LoginFlowState>) => {
        patch(partial);
        const validation = validateStep(get());
        patch({ detailMessage: validation.message, detailIsError: validation.invalid });
    };

    const setEmail = (email: string) => changeField({ email: email.trim() });
    const setConfirmEmail = (confirmEmail: string) => changeField({ confirmEmail: confirmEmail.trim() });
    const setContextField = (field: keyof LoginContext, value: string) => changeField({ context: { ...get().context, [field]: value } });

    const submit = () => {
        patch({ detailMessage: '', lockedToken: false });
        run(stepButtons[get().step].request);
    };

    const canSubmit = !state.loading && !state.lockedToken && !validateStep(state).invalid;

    return {
        state,
        canSubmit,
        submit,
        setEmail,
        setConfirmEmail,
        setContextField,
        showStep,
        requestResendToken: () => run('requestResendToken'),
        requestUnlockToken: () => run('requestUnlockToken'),
    };
}
