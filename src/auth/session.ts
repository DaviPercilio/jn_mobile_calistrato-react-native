import { useSyncExternalStore } from 'react';

import { secureStorage } from '@/auth/secure-storage';

/** A sessão do usuário: vai nos cabeçalhos sessionToken e email de toda requisição autenticada, como no front web. */
export interface Login {
    email: string;
    sessionToken: string;
    timestamp?: number;
    expirationDate?: string;
    dateItWasSaved?: string;
}

interface SessionSnapshot {
    loaded: boolean;
    login: Login | null;
}

const LOGIN_KEY = 'login';
const PAST_LOGINS_KEY = 'pastLogins';

let snapshot: SessionSnapshot = { loaded: false, login: null };
const listeners = new Set<() => void>();

const publish = (next: SessionSnapshot) => {
    snapshot = next;
    listeners.forEach((listener) => listener());
};

const parseLogin = (stored: string | null): Login | null => {
    if (!stored) {
        return null;
    }
    try {
        const login = JSON.parse(stored);
        return login && login.email && login.sessionToken ? login : null;
    } catch {
        return null;
    }
};

const readPastLogins = async (): Promise<string[]> => {
    try {
        const stored = await secureStorage.get(PAST_LOGINS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
};

export const session = {
    /** a API grava a sessão depois de responder ao login: um 401 logo em seguida é refeito (ver http.ts) */
    lastLoginTime: 0,

    get: (): Login | null => snapshot.login,

    isLoaded: (): boolean => snapshot.loaded,

    async load(): Promise<void> {
        const stored = await secureStorage.get(LOGIN_KEY).catch(() => null);
        publish({ loaded: true, login: parseLogin(stored) });
    },

    /** guarda a resposta do login (200 de POST login/{email} ou de POST login/{email}/password) */
    async save(response: any, fallbackEmail: string): Promise<Login> {
        const login: Login = {
            email: response?.email || fallbackEmail,
            sessionToken: response?.sessionToken,
            timestamp: response?.timestamp,
            expirationDate: response?.expirationDate,
            dateItWasSaved: response?.dateItWasSaved,
        };
        await secureStorage.set(LOGIN_KEY, JSON.stringify(login));
        const pastLogins = await readPastLogins();
        if (!pastLogins.includes(login.email)) {
            await secureStorage.set(PAST_LOGINS_KEY, JSON.stringify([...pastLogins, login.email]));
        }
        session.lastLoginTime = Date.now();
        publish({ loaded: true, login });
        return login;
    },

    async clear(): Promise<void> {
        await secureStorage.remove(LOGIN_KEY).catch(() => undefined);
        publish({ loaded: true, login: null });
    },

    /** o e-mail já entrou neste aparelho antes (mensagem de boas-vindas do login) */
    async hasPastLogin(email: string): Promise<boolean> {
        const pastLogins = await readPastLogins();
        return pastLogins.includes(email);
    },

    subscribe(listener: () => void): () => void {
        listeners.add(listener);
        return () => listeners.delete(listener);
    },
};

export const useSession = (): SessionSnapshot => useSyncExternalStore(session.subscribe, () => snapshot, () => snapshot);
