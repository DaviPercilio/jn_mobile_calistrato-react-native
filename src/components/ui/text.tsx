import React from 'react';
import { StyleSheet, Text as NativeText, TextProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Variant = 'title' | 'subtitle' | 'body' | 'caption' | 'label';

interface Props extends TextProps {
    variant?: Variant;
    color?: string;
}

export function Text({ variant = 'body', color, style, ...rest }: Props) {
    const theme = useTheme();
    const defaultColor = variant === 'caption' ? theme.textSecondary : theme.text;
    return <NativeText style={[styles[variant], { color: color ?? defaultColor }, style]} {...rest} />;
}

const styles = StyleSheet.create({
    title: { fontSize: 22, fontWeight: '700' },
    subtitle: { fontSize: 17, fontWeight: '600' },
    body: { fontSize: 15, lineHeight: 21 },
    caption: { fontSize: 13, lineHeight: 18 },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
});
