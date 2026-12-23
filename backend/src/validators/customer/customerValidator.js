import AppError from "../../utils/AppError.js";
import { isValidPhone } from "../../utils/phone.js";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Exportadas para o módulo de Appointments reaproveitar na RN003
// (nome, telefone e e-mail obrigatórios para agendar).
export const isValidName = (name) =>
    typeof name === "string" && name.trim().length > 0 && name.trim().length <= 150;

export const isValidEmail = (email) =>
    typeof email === "string" && email.trim().length <= 150 && EMAIL_REGEX.test(email.trim());

// Sem essa checagem, um id inválido chegaria ao Postgres e viraria erro 500.
const customerIdValidator = (req, res, next) => {
    if (!UUID_REGEX.test(req.params.id)) {
        return next(AppError("id must be a valid UUID", 400));
    }

    next();
};

const updateCustomerValidator = (req, res, next) => {
    const { name, phone, email, notes } = req.body ?? {};

    // PUT precisa mudar alguma coisa
    if ([name, phone, email, notes].every((field) => field === undefined)) {
        return next(AppError("Send at least one field: name, phone, email or notes", 400));
    }

    if (name !== undefined && !isValidName(name)) {
        return next(AppError("name must be a non-empty string with at most 150 characters", 400));
    }

    if (phone !== undefined && !isValidPhone(phone)) {
        return next(AppError("phone must have 10 to 13 digits (DDD + number)", 400));
    }

    if (email !== undefined && !isValidEmail(email)) {
        return next(AppError("email must be a valid e-mail with at most 150 characters", 400));
    }

    // notes aceita null para limpar a observação; limite igual ao da coluna (500)
    if (notes !== undefined && notes !== null) {
        if (typeof notes !== "string" || notes.length > 500) {
            return next(AppError("notes must be a string with at most 500 characters", 400));
        }
    }

    next();
};

export { customerIdValidator, updateCustomerValidator };
