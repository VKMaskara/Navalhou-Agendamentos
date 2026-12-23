// RN001: o telefone identifica o cliente. Para "(11) 99999-0000", "11 99999-0000" e
// "11999990000" serem o MESMO cliente, guardamos sempre só os dígitos.
export function normalizePhone(phone) {
    return String(phone).replace(/\D/g, '')
}

// Aceita só dígitos e a pontuação comum de telefone ( ) + - e espaço,
// com 10 a 13 dígitos (DDD + número, com ou sem DDI 55).
// Usada pelo Validator (formato); a limpeza em si é feita no Service.
export function isValidPhone(phone) {
    if (typeof phone !== 'string') return false
    if (!/^[\d\s()+-]+$/.test(phone)) return false

    const digits = normalizePhone(phone)
    return digits.length >= 10 && digits.length <= 13
}
