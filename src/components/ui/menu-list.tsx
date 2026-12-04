import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface MenuItem {
    title: string;
    description?: string;
    icon: keyof typeof Ionicons.glyphMap;
    /** sem onPress: a tela ainda não foi feita no app */
    onPress?: () => void;
}

/** a lista de telas de uma aba (o submenu do menu lateral do web) */
export function MenuList({ items }: { items: MenuItem[] }) {
    const theme = useTheme();
    return (
        <View style={[styles.list, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {items.map((item, index) => {
                const ready = !!item.onPress;
                return (
                    <Pressable
                        key={item.title}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: !ready }}
                        disabled={!ready}
                        onPress={item.onPress}
                        style={({ pressed }) => [
                            styles.item,
                            index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border },
                            pressed && { backgroundColor: theme.background },
                        ]}
                    >
                        <Ionicons name={item.icon} size={22} color={ready ? theme.tint : theme.textSecondary} />
                        <View style={styles.texts}>
                            <Text color={ready ? theme.text : theme.textSecondary}>{item.title}</Text>
                            {!!item.description && <Text variant="caption">{item.description}</Text>}
                            {!ready && <Text variant="caption">Em construção no app</Text>}
                        </View>
                        {ready && <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />}
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    list: { borderWidth: 1, borderRadius: Radius.md, overflow: 'hidden', marginBottom: Spacing.lg },
    item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, minHeight: 56, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
    texts: { flex: 1 },
});
