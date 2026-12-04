import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { session, useSession } from '@/auth/session';
import { stepButtons, stepTitles, useLoginFlow } from '@/auth/use-login-flow';
import { LoginStepFields } from '@/components/login/login-steps';
import { Button } from '@/components/ui/button';
import { MessageBox } from '@/components/ui/message-box';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { Brand, Spacing } from '@/constants/theme';

/** o login, aberto como modal por cima de qualquer tela (o ModalLogin do web) */
export default function LoginScreen() {
    const router = useRouter();
    const { login } = useSession();
    const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
    const flow = useLoginFlow(login?.email ?? '', close);
    const { state, canSubmit, submit, showStep, requestResendToken, requestUnlockToken } = flow;

    const title = state.title || stepTitles[state.step](state.email);
    const button = stepButtons[state.step];

    return (
        <Screen>
            <Stack.Screen options={{ title: 'Entrar' }} />
            <Text variant="title" style={styles.title}>
                {title}
            </Text>

            {!!state.reasonMessage && <MessageBox severity="warning" message={state.reasonMessage} />}

            <View pointerEvents={state.lockedToken ? 'none' : 'auto'} style={state.lockedToken && styles.locked}>
                <LoginStepFields flow={flow} />
                {!!state.detailMessage && <MessageBox severity={state.detailIsError ? 'error' : 'info'} message={state.detailMessage} />}
            </View>

            <Button label={button.label} onPress={submit} disabled={!canSubmit} loading={state.loading} />

            <View style={styles.footer}>
                {state.lockedToken ? (
                    <>
                        <Text color={Brand.danger} style={styles.center}>
                            Seu token está bloqueado!
                        </Text>
                        <Button variant="link" label="Toque aqui para solicitar desbloqueio" onPress={requestUnlockToken} />
                    </>
                ) : (
                    <StepFooter flow={flow} />
                )}
                {state.step !== 'RequestEmail' && !state.loading && (
                    <Button variant="link" label="Trocar o e-mail" onPress={() => showStep('RequestEmail', 'Trocar o e-mail')} />
                )}
                {state.step === 'SavePassword' && !state.lockedToken && !state.loading && (
                    <Button variant="link" label="Não recebeu ou perdeu o token? Reenviar" onPress={requestResendToken} />
                )}
            </View>
        </Screen>
    );
}

function StepFooter({ flow }: { flow: ReturnType<typeof useLoginFlow> }) {
    const { state, showStep } = flow;
    const [pastLogin, setPastLogin] = useState(false);

    useEffect(() => {
        let active = true;
        session.hasPastLogin(state.email).then((value) => active && setPastLogin(value));
        return () => {
            active = false;
        };
    }, [state.email]);

    if (state.step === 'RequestEmail') {
        const welcome = !state.email ? 'Informe o seu e-mail' : pastLogin ? 'Você já esteve aqui conosco, obrigado pelo retorno!!!' : 'Seja bem vindo ao seu primeiro acesso!!!';
        return (
            <Text variant="caption" style={styles.center}>
                {welcome}
            </Text>
        );
    }

    if (state.step === 'RequestPassword') {
        return (
            <Button
                variant="link"
                label="Esqueceu sua senha? Toque aqui!"
                onPress={() => showStep('SavePassword', 'Refazer sua senha', 'Preencha os campos para refazer a sua senha')}
            />
        );
    }

    return null;
}

const styles = StyleSheet.create({
    title: { marginBottom: Spacing.lg },
    locked: { opacity: 0.6 },
    footer: { marginTop: Spacing.lg, gap: Spacing.xs },
    center: { textAlign: 'center' },
});
