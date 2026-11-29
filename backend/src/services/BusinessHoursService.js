import {
    findBusinessHoursByBarbershop,
    upsertBusinessHour
} from '../repositories/BusinessHoursRepository.js'
import AppError from '../utils/AppError.js'

// "09:00" -> "09:00:00": padroniza o formato antes de comparar. Com zero à
// esquerda, a ordem do texto é a ordem do horário, então comparar strings basta.
function normalizeTime(time) {
    return time.length === 5 ? `${time}:00` : time
}

export async function listBusinessHours(requester) {
    // ADMIN e BARBER podem ler; o barbershop_id vem do token (RN018/RN020)
    return await findBusinessHoursByBarbershop(requester.barbershop_id)
}

export async function setBusinessHour(dayOfWeek, data, requester) {
    // RN020: só o ADMIN configura. Fica no início porque não toca o banco.
    if (requester.role !== 'ADMIN') {
        throw AppError('Only the barbershop admin can set business hours', 403)
    }

    let openTime
    let closeTime

    if (data.closed === true) {
        // RN021: dia fechado. As colunas são NOT NULL, então grava 00:00:00
        // (o mesmo padrão do seed). O cliente nem precisa mandar os horários.
        openTime = '00:00:00'
        closeTime = '00:00:00'
    } else {
        openTime = normalizeTime(data.open_time)
        closeTime = normalizeTime(data.close_time)

        if (openTime >= closeTime) {
            throw AppError('open_time must be before close_time', 400)
        }
    }

    // barbershop_id sempre do token, nunca do body nem da URL
    return await upsertBusinessHour(requester.barbershop_id, dayOfWeek, {
        open_time: openTime,
        close_time: closeTime,
        closed: data.closed === true
    })
}