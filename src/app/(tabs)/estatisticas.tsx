import React from 'react';

import { MenuList } from '@/components/ui/menu-list';
import { Screen } from '@/components/ui/screen';

/** Estatísticas do web: públicas, sem login */
export default function StatisticsTab() {
    return (
        <Screen>
            <MenuList
                items={[
                    { title: 'Oferta x demanda', icon: 'swap-vertical-outline' },
                    { title: 'Estatísticas das vagas', icon: 'bar-chart-outline' },
                    { title: 'Curiosidades', icon: 'bulb-outline' },
                    { title: 'Grupos de vagas do Telegram', icon: 'paper-plane-outline' },
                ]}
            />
        </Screen>
    );
}
