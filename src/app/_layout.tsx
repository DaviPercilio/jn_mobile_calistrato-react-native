import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { onUnauthorized } from '@/api/http';
import { session, useSession } from '@/auth/session';
import { Brand } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const scheme = useColorScheme();
    const router = useRouter();
    const segments = useSegments();
    const { loaded } = useSession();

    // a sessão guardada é lida antes da primeira tela: sem isso a tela abriria como se não houvesse login
    useEffect(() => {
        session.load().finally(() => SplashScreen.hideAsync());
    }, []);

    // 401 de qualquer tela: a sessão acabou (expirou, ou o usuário saiu em outro aparelho) e o login abre por cima
    const onLoginScreen = segments[0] === 'login';
    useEffect(
        () =>
            onUnauthorized(() => {
                if (!onLoginScreen) {
                    router.push('/login');
                }
            }),
        [onLoginScreen, router]
    );

    const baseTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;
    const theme = { ...baseTheme, colors: { ...baseTheme.colors, primary: Brand.primary } };

    if (!loaded) {
        return null;
    }

    return (
        <ThemeProvider value={theme}>
            <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="login" options={{ presentation: 'modal', title: 'Entrar' }} />
            </Stack>
        </ThemeProvider>
    );
}
