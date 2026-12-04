import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useSession } from '@/auth/session';
import { Button } from '@/components/ui/button';
import { MenuList } from '@/components/ui/menu-list';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';

export default function HomeTab() {
    const router = useRouter();
    const { login } = useSession();

    return (
        <Screen>
            <View style={styles.header}>
                <Text variant="title">JobsNow</Text>
                <Text variant="caption">{login ? `Olá, ${login.email}` : 'Currículos e vagas de tecnologia'}</Text>
            </View>

            {!login && (
                <View style={styles.login}>
                    <Button label="Entrar" onPress={() => router.push('/login')} />
                </View>
            )}

            <MenuList
                items={[
                    { title: 'Política de privacidade', icon: 'shield-checkmark-outline' },
                    { title: 'Nosso backend', icon: 'server-outline' },
                ]}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: { marginBottom: Spacing.lg, gap: Spacing.xs },
    login: { marginBottom: Spacing.lg },
});
