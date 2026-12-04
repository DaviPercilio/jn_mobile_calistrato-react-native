import { apiBaseUrl, ApiName } from '@/config/api';
import { session } from '@/auth/session';

/**
 * Porte do app/JnAjax.js do front web para o app: as telas reagem por status HTTP, como lá (cada status com o seu
 * tratamento), e a sessão vai nos cabeçalhos sessionToken e email.
 *
 * Diferenças em relação ao web:
 * - devolve uma Promise em vez de receber callbacks; dispatch() faz o papel do mapa de callbacks por status;
 * - sem o cache de respostas no localStorage (fica para depois, quando uma tela precisar).
 */
export type HttpMethod = 'GET' | 'HEAD' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface HttpResponse<T = any> {
    /** 0 quando não houve resposta (API fora do ar, sem rede, endereço errado) */
    status: number;
    body: T;
}

export interface RequestOptions {
    method?: HttpMethod;
    body?: unknown;
    /** rotas públicas (estatísticas, política de privacidade) e o próprio login não levam a sessão */
    withoutSession?: boolean;
}

// a API grava a sessão depois de responder ao login: logo em seguida, uma requisição com a sessão nova pode levar 401
const RETRY_401_AFTER_LOGIN_WINDOW = 15000;
const RETRY_401_AFTER_LOGIN_DELAY = 1000;
const RETRY_401_AFTER_LOGIN_ATTEMPTS = 5;

const isRecentLogin = () => Date.now() - session.lastLoginTime < RETRY_401_AFTER_LOGIN_WINDOW;

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const parseBody = (text: string): any => {
    if (!text) {
        return {};
    }
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
};

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

/** avisado a cada 401 sem sessão válida: o layout raiz abre a tela de login */
export const onUnauthorized = (listener: UnauthorizedListener): (() => void) => {
    unauthorizedListeners.add(listener);
    return () => unauthorizedListeners.delete(listener);
};

const notifyUnauthorized = () => unauthorizedListeners.forEach((listener) => listener());

const send = async (url: string, method: HttpMethod, headers: Record<string, string>, body: string | undefined): Promise<HttpResponse> => {
    try {
        const response = await fetch(url, { method, headers, body });
        const text = await response.text();
        return { status: response.status, body: parseBody(text) };
    } catch (error: any) {
        console.warn(`Sem resposta de ${url}: ${error?.message}`);
        return { status: 0, body: {} };
    }
};

/**
 * Faz a requisição. O caminho pode ter {email}, trocado pelo e-mail da sessão (como no web); sem sessão, um caminho com
 * {email} nem sai do aparelho e volta como 401.
 */
export async function request<T = any>(api: ApiName, path: string, options: RequestOptions = {}): Promise<HttpResponse<T>> {
    const { method = 'GET', body, withoutSession = false } = options;
    const login = withoutSession ? null : session.get();

    if (path.includes('{email}') && !login) {
        notifyUnauthorized();
        return { status: 401, body: {} as T };
    }

    const resolvedPath = login ? path.replace('{email}', encodeURIComponent(login.email)) : path;
    const url = `${apiBaseUrl(api)}/${resolvedPath.replace(/^\//, '')}`;

    const headers: Record<string, string> = {};
    if (login) {
        headers.sessionToken = login.sessionToken;
        headers.email = login.email;
    }
    const withoutBody = method === 'GET' || method === 'HEAD';
    const payload = withoutBody || body === undefined ? undefined : JSON.stringify(body);
    if (payload !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    let response = await send(url, method, headers, payload);
    for (let attempt = 1; response.status === 401 && login && isRecentLogin() && attempt < RETRY_401_AFTER_LOGIN_ATTEMPTS; attempt++) {
        await wait(RETRY_401_AFTER_LOGIN_DELAY);
        response = await send(url, method, headers, payload);
    }

    if (response.status === 401 && !withoutSession) {
        notifyUnauthorized();
    }
    return response as HttpResponse<T>;
}

export type StatusHandlers = { [status: number]: (body: any) => void } & {
    /** status sem tratamento próprio */
    otherwise?: (body: any, status: number) => void;
};

/** chama o tratamento do status da resposta, como o mapa de callbacks por status do JnAjax */
export const dispatch = (response: HttpResponse, handlers: StatusHandlers): void => {
    const handler = handlers[response.status];
    if (handler) {
        handler(response.body);
        return;
    }
    if (handlers.otherwise) {
        handlers.otherwise(response.body, response.status);
        return;
    }
    console.log('status imprevisto', response.status, response.body);
};
