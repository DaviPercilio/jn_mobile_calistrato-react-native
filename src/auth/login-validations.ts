/**
 * As validações dos campos do login, iguais às do front web (RequestEmail, ConfirmEmail, RequestPassword e
 * SavePassword de presentation/auth). Cada uma devolve se o botão fica desabilitado e a mensagem a mostrar.
 */
export interface LoginContext {
    password?: string;
    confirmPassword?: string;
    token?: string;
    channel?: string;
    goal?: string;
}

export interface Validation {
    invalid: boolean;
    message: string;
}

const valid: Validation = { invalid: false, message: '' };

export const passwordRules = 'ela deve conter ao menos 8 caractéres, ao menos uma letra maiúscula, ao menos um número e ao menos um caractere especial';

export const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const TOKEN_LENGTH = 8;

export const validateEmail = (value: string): Validation => {
    if (!value) {
        return { invalid: true, message: 'Favor informar um e-mail ao qual você tenha pleno acesso' };
    }
    if (!emailRegex.test(value)) {
        return { invalid: true, message: `O e-mail '${value}' está em formato inválido` };
    }
    return valid;
};

export const validateConfirmEmail = (value: string, email: string): Validation => {
    if (value !== email) {
        return { invalid: true, message: `O e-mail '${value}' informado nesta tela, não é o mesmo e-mail '${email}' informado na tela anterior` };
    }
    return valid;
};

export const validatePassword = (context: LoginContext, wrongAttempts: string[]): Validation => {
    if (context.password && !passwordRegex.test(context.password)) {
        return { invalid: true, message: `A senha está inválida, ${passwordRules}` };
    }
    if (!context.password) {
        return { invalid: true, message: `Informe a senha, ${passwordRules}` };
    }
    if (wrongAttempts.includes(context.password)) {
        return { invalid: true, message: 'Esta senha já foi digitada antes e está incorreta, tente outra senha!' };
    }
    return valid;
};

export const validateSavePassword = (context: LoginContext, wrongAttempts: string[]): Validation => {
    if (context.password && !passwordRegex.test(context.password)) {
        return { invalid: true, message: `A senha está inválida, ${passwordRules}` };
    }
    if (context.confirmPassword && !passwordRegex.test(context.confirmPassword)) {
        return { invalid: true, message: `A confirmação de senha está inválida, ${passwordRules}` };
    }
    if (context.password && context.confirmPassword && context.password !== context.confirmPassword) {
        return { invalid: true, message: 'As duas senhas não são iguais' };
    }
    if (context.token && context.token.length !== TOKEN_LENGTH) {
        return { invalid: true, message: `Token não digitado corretamente, ele deve conter exatamente ${TOKEN_LENGTH} caracteres` };
    }
    if (!context.password) {
        return { invalid: true, message: `Informe a senha, ${passwordRules}` };
    }
    if (!context.confirmPassword) {
        return { invalid: true, message: `Informe a confirmação de senha, ${passwordRules}` };
    }
    if (!context.token) {
        return { invalid: true, message: `Informe o token, ele deve conter exatamente ${TOKEN_LENGTH} caracteres` };
    }
    if (wrongAttempts.includes(context.token)) {
        return { invalid: true, message: 'Este token já foi digitado antes e está incorreto, tente outro!' };
    }
    return valid;
};
