import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { request } from '@/api/http';
import { session, useSession } from '@/auth/session';
import { Button } from '@/components/ui/button';
import { MenuList } from '@/components/ui/menu-list';
import { MessageBox } from '@/components/ui/message-box';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';

/** Meus dados do web: as telas do candidato, e o Sair do cabeçalho */
export default function MyDataTab() {
    const router = useRouter();
    const { login } = useSession();
    const [logoutMessage, setLogoutMessage] = useState('');

    // como no header do web: a sessão sai do aparelho na hora, e o DELETE avisa o servidor
    const logout = async () => {
        if (!login) {
            return;
        }
        await session.clear();
        const response = await request('login', `login/${encodeURIComponent(login.email)}/${login.sessionToken}`, { method: 'DELETE', withoutSession: true });
        const message = response.status === 404 ? `O usuário '${login.email}' não está logado neste sistema!` : `O usuário '${login.email}' encerrou o login com sucesso!`;
        setLogoutMessage(message);
    };

    if (!login) {
        return (
            <Screen>
                {!!logoutMessage && <MessageBox severity="success" message={logoutMessage} />}
                <Text style={styles.paragraph}>Entre com o seu e-mail para ver e editar o seu currículo, quem viu o seu currículo e as vagas compatíveis com você.</Text>
                <Button label="Entrar" onPress={() => router.push('/login')} />
            </Screen>
        );
    }

    return (
        <Screen>
            <View style={styles.header}>
                <Text variant="caption">Logado como</Text>
                <Text variant="subtitle">{login.email}</Text>
            </View>
            <MenuList
                items={[
                    { title: 'Sobre mim', description: 'O seu currículo', icon: 'person-outline' },
                    { title: 'Quem me viu', icon: 'eye-outline' },
                    { title: 'Minhas vagas', icon: 'briefcase-outline' },
                    { title: 'Acessos', icon: 'key-outline' },
                    { title: 'Chamados', icon: 'chatbubbles-outline' },
                ]}
            />
            <Button variant="outline" label="Sair" onPress={logout} />
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: { marginBottom: Spacing.lg, gap: Spacing.xs },
    paragraph: { marginBottom: Spacing.lg },
});
