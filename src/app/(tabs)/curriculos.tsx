import React from 'react';

import { MenuList } from '@/components/ui/menu-list';
import { Screen } from '@/components/ui/screen';

/** Meu Recrutamento do web: as telas do recrutador */
export default function ResumesTab() {
    return (
        <Screen>
            <MenuList
                items={[
                    { title: 'Buscar currículos', icon: 'search-outline' },
                    { title: 'Minhas vagas', icon: 'briefcase-outline' },
                    { title: 'Vagas cadastradas', icon: 'albums-outline' },
                    { title: 'Currículos da semana', icon: 'calendar-outline' },
                    { title: 'Currículos da vaga', icon: 'people-outline' },
                    { title: 'Cvs visualizados', icon: 'eye-outline' },
                ]}
            />
        </Screen>
    );
}
