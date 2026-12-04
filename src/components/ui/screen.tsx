import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ScreenProps {
    children: React.ReactNode;
    /** false nas telas com lista própria (FlatList), que rolam sozinhas */
    scroll?: boolean;
}

/**
 * O contêiner de toda tela: respeita o entalhe e a barra do sistema, sobe o conteúdo quando o teclado abre e, em telas
 * largas (tablet, celular deitado, web), centraliza o conteúdo numa coluna de MaxContentWidth.
 */
export function Screen({ children, scroll = true }: ScreenProps) {
    const theme = useTheme();
    const content = <View style={styles.column}>{children}</View>;

    return (
        <SafeAreaView edges={['left', 'right']} style={[styles.flex, { backgroundColor: theme.background }]}>
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                {scroll ? (
                    <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                        {content}
                    </ScrollView>
                ) : (
                    content
                )}
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    scrollContent: { flexGrow: 1, padding: Spacing.md },
    column: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
});
