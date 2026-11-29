import AppError from "../../utils/AppError.js";

// HH:MM ou HH:MM:SS, de 00:00 a 23:59:59
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

const setBusinessHourValidator = (req, res, next) => {
    const { dayOfWeek } = req.params;
    // no Express 5, req.body pode vir undefined quando não há corpo
    const { closed, open_time, close_time } = req.body ?? {};

    // o parâmetro da URL chega como string: de "0" (domingo) a "6" (sábado)
    if (!/^[0-6]$/.test(dayOfWeek)) {
        return next(AppError("dayOfWeek must be an integer from 0 (sunday) to 6 (saturday)", 400));
    }

    if (typeof closed !== "boolean") {
        return next(AppError("closed is required and must be a boolean", 400));
    }

    // dia fechado: os horários não importam (o Service grava 00:00:00)
    if (closed === true) {
        return next();
    }

    if (!open_time || !close_time) {
        return next(AppError("open_time and close_time are required when closed is false", 400));
    }

    if (
        typeof open_time !== "string" ||
        typeof close_time !== "string" ||
        !TIME_REGEX.test(open_time) ||
        !TIME_REGEX.test(close_time)
    ) {
        return next(AppError("open_time and close_time must be in HH:MM or HH:MM:SS format", 400));
    }

    next();
};

export { setBusinessHourValidator };