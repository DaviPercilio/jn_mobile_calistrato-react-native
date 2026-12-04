import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Onde a sessão fica guardada: no celular, no armazenamento seguro do sistema (Keychain no iOS, Keystore no Android);
 * na versão web do Expo, que não tem armazenamento seguro, no localStorage, como no front web.
 */
const isWeb = Platform.OS === 'web';

export const secureStorage = {
    async get(key: string): Promise<string | null> {
        if (isWeb) {
            return globalThis.localStorage?.getItem(key) ?? null;
        }
        return SecureStore.getItemAsync(key);
    },

    async set(key: string, value: string): Promise<void> {
        if (isWeb) {
            globalThis.localStorage?.setItem(key, value);
            return;
        }
        await SecureStore.setItemAsync(key, value);
    },

    async remove(key: string): Promise<void> {
        if (isWeb) {
            globalThis.localStorage?.removeItem(key);
            return;
        }
        await SecureStore.deleteItemAsync(key);
    },
};
