import AppError from "../../utils/AppError.js";

// UUID v1–v8 no formato 8-4-4-4-12. Sem essa checagem, um id inválido chega ao Postgres
// e estoura erro 22P02 (vira 500). Com ela, vira um 400 limpo.
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Data/hora ISO COM fuso no final: "Z" ou "+/-HH:MM". Exigimos o fuso porque sem ele
// o Node interpreta no fuso do servidor, e o bloqueio mudaria de horário conforme a máquina.
// Ex.: 2026-12-01T09:00:00-03:00
const ISO_WITH_OFFSET_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

const isValidDateTime = (value) =>
    typeof value === "string" &&
    ISO_WITH_OFFSET_REGEX.test(value) &&
    !Number.isNaN(Date.parse(value)); // pega datas impossíveis, como 2026-02-31

const createScheduleBlockValidator = (req, res, next) => {
    // no Express 5, req.body pode vir undefined quando não há corpo
    const { barber_id, start_datetime, end_datetime, reason } = req.body ?? {};

    // barber_id é opcional aqui: o BARBER não manda (vem do token) e o ADMIN é checado no Service.
    // Mas se vier, precisa ser UUID.
    if (barber_id !== undefined && (typeof barber_id !== "string" || !UUID_REGEX.test(barber_id))) {
        return next(AppError("barber_id must be a valid UUID", 400));
    }

    if (!isValidDateTime(start_datetime) || !isValidDateTime(end_datetime)) {
        return next(
            AppError("start_datetime and end_datetime are required and must be ISO 8601 with timezone (e.g. 2026-12-01T09:00:00-03:00)", 400)
        );
    }

    // reason é opcional; limite igual ao da coluna (string de 225)
    if (reason !== undefined && reason !== null) {
        if (typeof reason !== "string" || reason.length > 225) {
            return next(AppError("reason must be a string with at most 225 characters", 400));
        }
    }

    next();
};

const deleteScheduleBlockValidator = (req, res, next) => {
    if (!UUID_REGEX.test(req.params.id)) {
        return next(AppError("id must be a valid UUID", 400));
    }

    next();
};

export { createScheduleBlockValidator, deleteScheduleBlockValidator };
