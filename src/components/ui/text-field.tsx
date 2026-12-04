import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface TextFieldProps extends Omit<TextInputProps, 'onChange'> {
    label: string;
    help?: string;
    /** campo de senha, com o olho para mostrar e esconder */
    secret?: boolean;
}

export function TextField({ label, help, secret = false, editable = true, style, ...inputProps }: TextFieldProps) {
    const theme = useTheme();
    const [hidden, setHidden] = useState(true);

    return (
        <View style={styles.container}>
            <Text variant="label">{label}</Text>
            <View style={[styles.inputRow, { borderColor: theme.border, backgroundColor: editable ? theme.card : theme.background }]}>
                <TextInput
                    {...inputProps}
                    editable={editable}
                    secureTextEntry={secret && hidden}
                    placeholderTextColor={theme.textSecondary}
                    style={[styles.input, { color: theme.text }, style]}
                />
                {secret && (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={hidden ? 'Mostrar a senha' : 'Esconder a senha'}
                        hitSlop={12}
                        onPress={() => setHidden(!hidden)}
                    >
                        <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={22} color={theme.textSecondary} />
                    </Pressable>
                )}
            </View>
            {help && <Text variant="caption" style={styles.help}>{help}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: Spacing.md },
    inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: Radius.sm, paddingHorizontal: Spacing.md },
    input: { flex: 1, minHeight: 48, fontSize: 16 },
    help: { marginTop: Spacing.xs },
});
