import React from 'react';

import { OptionGroup } from '@/components/ui/option-group';
import { TextField } from '@/components/ui/text-field';
import { TOKEN_LENGTH } from '@/auth/login-validations';
import { useLoginFlow } from '@/auth/use-login-flow';

type Flow = ReturnType<typeof useLoginFlow>;

/** os campos de cada passo do login: RequestEmail, ConfirmEmail, RequestPassword, SavePassword e RequestAnswers do web */
export function LoginStepFields({ flow }: { flow: Flow }) {
    const { state, submit, canSubmit, setEmail, setConfirmEmail, setContextField } = flow;
    const readOnly = state.lockedToken || state.loading;
    // "Concluir" no teclado do último campo executa o botão do passo, como o Enter no web
    const submitIfValid = () => canSubmit && submit();

    if (state.step === 'RequestEmail') {
        return (
            <TextField
                label="E-mail"
                value={state.email}
                onChangeText={setEmail}
                editable={!readOnly}
                placeholder="voce@exemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={submitIfValid}
                autoFocus
            />
        );
    }

    if (state.step === 'ConfirmEmail') {
        return (
            <TextField
                label="Confirme o e-mail"
                value={state.confirmEmail}
                onChangeText={setConfirmEmail}
                editable={!readOnly}
                placeholder="Digite o e-mail de novo"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={submitIfValid}
                autoFocus
            />
        );
    }

    if (state.step === 'RequestPassword') {
        return (
            <TextField
                label="Senha"
                secret
                value={state.context.password ?? ''}
                onChangeText={(value) => setContextField('password', value)}
                editable={!readOnly}
                placeholder="Digite a sua senha"
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={submitIfValid}
                autoFocus
            />
        );
    }

    if (state.step === 'SavePassword') {
        return (
            <>
                <TextField
                    label="Senha"
                    secret
                    value={state.context.password ?? ''}
                    onChangeText={(value) => setContextField('password', value)}
                    editable={!readOnly}
                    placeholder="Digite uma senha"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    textContentType="newPassword"
                    help="Ao menos 8 caracteres, com uma letra maiúscula, um número e um caractere especial."
                />
                <TextField
                    label="Confirme a senha"
                    secret
                    value={state.context.confirmPassword ?? ''}
                    onChangeText={(value) => setContextField('confirmPassword', value)}
                    editable={!readOnly}
                    placeholder="Confirme a senha"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    textContentType="newPassword"
                />
                <TextField
                    label={`Token recebido no e-mail '${state.email}'`}
                    value={state.context.token ?? ''}
                    onChangeText={(value) => setContextField('token', value.toUpperCase())}
                    editable={!readOnly}
                    placeholder="8 letras ou números, como no e-mail"
                    maxLength={TOKEN_LENGTH}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    autoComplete="one-time-code"
                    textContentType="oneTimeCode"
                    returnKeyType="done"
                    onSubmitEditing={submitIfValid}
                    style={{ letterSpacing: 4, fontFamily: 'monospace' }}
                />
            </>
        );
    }

    return (
        <>
            <OptionGroup
                label="Como você nos conheceu?"
                value={state.context.channel}
                onChange={(value) => setContextField('channel', value)}
                options={[
                    { value: 'linkedin', label: 'Por alguém ou por anúncio no linkedin' },
                    { value: 'telegram', label: 'Grupos de vagas no telegram' },
                    { value: 'friends', label: 'Indicação de amigos' },
                    { value: 'others', label: 'outros' },
                ]}
            />
            <OptionGroup
                label="Qual seu objetivo?"
                value={state.context.goal}
                onChange={(value) => setContextField('goal', value)}
                options={[
                    { value: 'jobs', label: 'Salários e Empregos' },
                    { value: 'recruiting', label: 'Ver currículos' },
                ]}
            />
        </>
    );
}
