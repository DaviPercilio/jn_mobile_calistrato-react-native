import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { Brand, Radius, Spacing } from '@/constants/theme';

type Variant = 'primary' | 'outline' | 'danger' | 'link';

interface ButtonProps {
    label: string;
    onPress: () => void;
    variant?: Variant;
    disabled?: boolean;
    loading?: boolean;
}

/** o LoadingButton do web: desabilitado enquanto inválido, com o indicador de carregamento no lugar do texto */
export function Button({ label, onPress, variant = 'primary', disabled = false, loading = false }: ButtonProps) {
    const inactive = disabled || loading;
    const palette = variants[variant];

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: inactive, busy: loading }}
            disabled={inactive}
            onPress={onPress}
            style={({ pressed }) => [styles.base, palette.container, inactive && styles.inactive, pressed && styles.pressed]}
        >
            {loading ? <ActivityIndicator color={palette.text.color} /> : <Text style={[styles.text, palette.text]}>{label}</Text>}
        </Pressable>
    );
}

const variants = {
    primary: StyleSheet.create({ container: { backgroundColor: Brand.primary }, text: { color: '#ffffff' } }),
    danger: StyleSheet.create({ container: { backgroundColor: Brand.danger }, text: { color: '#ffffff' } }),
    outline: StyleSheet.create({ container: { borderWidth: 1, borderColor: Brand.primary }, text: { color: Brand.primary } }),
    link: StyleSheet.create({ container: { minHeight: 0, paddingVertical: Spacing.sm }, text: { color: Brand.primary, fontWeight: '500' } }),
};

const styles = StyleSheet.create({
    // 48 de altura: a área de toque mínima recomendada para o dedo
    base: { minHeight: 48, borderRadius: Radius.sm, paddingHorizontal: Spacing.md, alignItems: 'center', justifyContent: 'center' },
    text: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
    inactive: { opacity: 0.55 },
    pressed: { opacity: 0.8 },
});
