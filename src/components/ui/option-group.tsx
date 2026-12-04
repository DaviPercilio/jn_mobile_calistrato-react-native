import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface Option {
    value: string;
    label: string;
}

interface OptionGroupProps {
    label: string;
    options: Option[];
    value: string | undefined;
    onChange: (value: string) => void;
}

/** escolha única entre poucas opções: no celular, opções visíveis são melhores que um select que abre outra camada */
export function OptionGroup({ label, options, value, onChange }: OptionGroupProps) {
    const theme = useTheme();
    return (
        <View style={styles.container} accessibilityRole="radiogroup" accessibilityLabel={label}>
            <Text variant="label">{label}</Text>
            {options.map((option) => {
                const selected = option.value === value;
                return (
                    <Pressable
                        key={option.value}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected }}
                        onPress={() => onChange(option.value)}
                        style={[
                            styles.option,
                            { borderColor: selected ? Brand.primary : theme.border, backgroundColor: selected ? Brand.primaryLight : theme.card },
                        ]}
                    >
                        <View style={[styles.radio, { borderColor: selected ? Brand.primary : theme.textSecondary }]}>
                            {selected && <View style={styles.radioDot} />}
                        </View>
                        <Text color={selected ? Brand.primary : theme.text} style={styles.optionText}>
                            {option.label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: Spacing.md },
    option: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, minHeight: 48, borderWidth: 1, borderRadius: Radius.sm, paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
    radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
    radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Brand.primary },
    optionText: { flex: 1 },
});
