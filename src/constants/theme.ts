import { Platform } from 'react-native';

/** As cores do front web (tailwind.config.js do jn_frontend_calistrato-react). */
export const Brand = {
    primary: '#4361ee',
    primaryLight: '#eaf1ff',
    secondary: '#805dca',
    secondaryLight: '#ebe4f7',
    success: '#00ab55',
    successLight: '#ddf5f0',
    danger: '#e7515a',
    dangerLight: '#fff5f5',
    warning: '#e2a03f',
    warningLight: '#fff9ed',
    info: '#2196f3',
    infoLight: '#e7f7ff',
    dark: '#3b3f5c',
} as const;

export const Colors = {
    light: {
        text: '#0e1726',
        textSecondary: '#888ea8',
        background: '#fafafa',
        card: '#ffffff',
        border: '#e0e6ed',
        tint: Brand.primary,
    },
    dark: {
        text: '#e0e6ed',
        textSecondary: '#888ea8',
        background: '#060818',
        card: '#0e1726',
        border: '#1b2e4b',
        tint: Brand.primary,
    },
} as const;

export type ThemeColors = (typeof Colors)['light' | 'dark'];

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
} as const;

export const Radius = {
    sm: 6,
    md: 10,
    lg: 16,
} as const;

/** largura máxima do conteúdo: em tablet, no celular deitado e na web o conteúdo fica centralizado */
export const MaxContentWidth = 640;

export const Fonts = Platform.select({
    ios: { mono: 'Menlo' },
    default: { mono: 'monospace' },
});
