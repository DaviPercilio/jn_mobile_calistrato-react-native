/**
 * As duas APIs do JobsNow, as mesmas do front web (NEXT_PUBLIC_VIS_API_URL e NEXT_PUBLIC_LOGIN_API_URL).
 *
 * vis: currículos, vagas, recrutador, estatísticas (porta 8081 local)
 * login: login, token, senha e chamados (porta 8082 local)
 *
 * No celular físico "localhost" é o próprio celular: para usar as APIs rodando no computador, ponha no .env o IP da rede
 * local (ex.: http://192.168.0.10:8081). Variáveis EXPO_PUBLIC_* entram no app na hora do build/start.
 */
export type ApiName = 'vis' | 'login';

const apiUrls: Record<ApiName, string> = {
    vis: process.env.EXPO_PUBLIC_VIS_API_URL ?? 'http://localhost:8081',
    login: process.env.EXPO_PUBLIC_LOGIN_API_URL ?? 'http://localhost:8082',
};

export const apiBaseUrl = (api: ApiName): string => apiUrls[api];

export const supportEmail = 'onias85@gmail.com';
