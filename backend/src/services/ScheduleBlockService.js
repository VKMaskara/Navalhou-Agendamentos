import {
    createScheduleBlock,
    findScheduleBlockById,
    deleteScheduleBlock,
    listScheduleBlocksByBarber,
    listScheduleBlocksByBarbershop
} from '../repositories/ScheduleBlockRepository.js'
import { findUserById } from '../repositories/UserRepository.js'
import AppError from '../utils/AppError.js'

// RN023 + RN024 + RN025: cria o bloqueio.
//  - BARBER: o barbeiro é sempre ele mesmo (id do token). Um barber_id no body é ignorado.
//  - ADMIN: precisa informar de qual barbeiro da barbearia dele é o bloqueio.
// Dia inteiro (RN025) não tem flag: o cliente manda o início e o fim cobrindo o dia.
export async function createBlock(data, requester) {
    let barberId

    if (requester.role === 'BARBER') {
        // RN024: o barbeiro só bloqueia a própria agenda
        barberId = requester.id
    } else {
        // RN024: o proprietário bloqueia a agenda de um barbeiro da barbearia
        if (!data.barber_id) {
            throw AppError('barber_id is required when the admin creates a block', 400)
        }

        const barber = await findUserById(data.barber_id)

        // RN018: barbeiro de outra barbearia (ou inexistente, ou que não é BARBER) → 404.
        // Mesma resposta para os três casos, para não revelar que o id existe em outra barbearia.
        if (!barber || barber.barbershop_id !== requester.barbershop_id || barber.role !== 'BARBER') {
            throw AppError('Barber not found', 404)
        }

        // Mesmo critério que você usou em barber_services: recurso desativado → 409
        if (!barber.active) {
            throw AppError('Barber is inactive', 409)
        }

        barberId = barber.id
    }

    // O validator já garantiu que são datas válidas com fuso; aqui vira Date para comparar
    const start = new Date(data.start_datetime)
    const end = new Date(data.end_datetime)

    if (start >= end) {
        throw AppError('start_datetime must be before end_datetime', 400)
    }

    // toISOString() converte para UTC, que é como o timestamptz guarda de qualquer jeito
    return await createScheduleBlock({
        barber_id: barberId,
        start_datetime: start.toISOString(),
        end_datetime: end.toISOString(),
        reason: data.reason ?? null
    })
}

// RN024 + RN018: ADMIN vê todos os bloqueios da barbearia; BARBER vê só os seus.
export async function listBlocks(requester) {
    if (requester.role === 'ADMIN') {
        return await listScheduleBlocksByBarbershop(requester.barbershop_id)
    }

    return await listScheduleBlocksByBarber(requester.id)
}

// CU12: desbloqueia (remove) um bloqueio.
export async function removeBlock(id, requester) {
    // RN018: a busca já filtra pela barbearia do token. Bloqueio de outra barbearia = 404.
    const block = await findScheduleBlockById(id, requester.barbershop_id)

    if (!block) {
        throw AppError('Schedule block not found', 404)
    }

    // RN024: o BARBER só remove os próprios. Aqui é 403 (e não 404) porque o bloqueio
    // é da mesma barbearia dele, então não há vazamento entre barbearias.
    if (requester.role === 'BARBER' && block.barber_id !== requester.id) {
        throw AppError('Access denied: you can only remove your own blocks', 403)
    }

    await deleteScheduleBlock(id)
}
