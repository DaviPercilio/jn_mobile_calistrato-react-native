import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { Brand, Radius, Spacing } from '@/constants/theme';

type Severity = 'error' | 'info' | 'warning' | 'success';

const palettes: Record<Severity, { color: string; background: string; icon: keyof typeof Ionicons.glyphMap }> = {
    error: { color: Brand.danger, background: Brand.dangerLight, icon: 'warning-outline' },
    warning: { color: Brand.warning, background: Brand.warningLight, icon: 'warning-outline' },
    info: { color: Brand.info, background: Brand.infoLight, icon: 'information-circle-outline' },
    success: { color: Brand.success, background: Brand.successLight, icon: 'checkmark-circle-outline' },
};

/** a caixa de aviso do login do web: vermelha para erro, azul para orientação, amarela para o motivo */
export function MessageBox({ severity, message }: { severity: Severity; message: string }) {
    const palette = palettes[severity];
    return (
        <View
            accessibilityRole={severity === 'error' ? 'alert' : 'text'}
            style={[styles.box, { borderColor: palette.color, backgroundColor: palette.background }]}
        >
            <Ionicons name={palette.icon} size={18} color={palette.color} style={styles.icon} />
            <Text variant="caption" color={palette.color} style={styles.text}>
                {message}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    box: { flexDirection: 'row', gap: Spacing.sm, borderWidth: 1, borderRadius: Radius.sm, padding: Spacing.sm + 2, marginBottom: Spacing.md },
    icon: { marginTop: 1 },
    text: { flex: 1 },
});
