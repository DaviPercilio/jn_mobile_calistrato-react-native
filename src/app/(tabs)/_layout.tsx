import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import React from 'react';
import { ColorValue } from 'react-native';

import { Brand } from '@/constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcon = (name: IconName) => {
    const TabIcon = ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />;
    return TabIcon;
};

/** as abas do app: os grupos do menu lateral do web */
export default function TabsLayout() {
    return (
        <Tabs screenOptions={{ tabBarActiveTintColor: Brand.primary }}>
            <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: tabIcon('home-outline') }} />
            <Tabs.Screen name="curriculos" options={{ title: 'Currículos', tabBarIcon: tabIcon('document-text-outline') }} />
            <Tabs.Screen name="estatisticas" options={{ title: 'Estatísticas', tabBarIcon: tabIcon('stats-chart-outline') }} />
            <Tabs.Screen name="meus-dados" options={{ title: 'Meus dados', tabBarIcon: tabIcon('person-circle-outline') }} />
        </Tabs>
    );
}
