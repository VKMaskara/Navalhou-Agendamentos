import knex from '../database/connection.js'

//(isolamento) precisa ser garantida

export async function createScheduleBlock(data) {
    const [createdBlock] = await knex('schedule_blocks').insert(data).returning('*');
    return createdBlock;

}

// RN018: busca o bloqueio SÓ se o barbeiro dono dele for da barbearia informada.
// Se o id existir mas for de outra barbearia, o JOIN + WHERE não encontra nada
// (retorna undefined), e o Service responde 404 sem revelar que o id existe.
// Prefixar as colunas (schedule_blocks.id) evita ambiguidade: as duas tabelas têm "id".

export async function findScheduleBlockById(id, barbershopId) {
    const block = await knex('schedule_blocks')
        .join('users', 'schedule_blocks.barber_id', '=', 'users.id')
        .where({
            'schedule_blocks.id': id,
            'users.barbershop_id': barbershopId
        })
        .select('schedule_blocks.*') // só as colunas do bloqueio, sem vazar dados do usuário
        .first()

    return block
}

// CU12 (desbloquear): remove de vez (hard delete), já que a tabela não tem coluna de status.
// Retorna quantas linhas foram apagadas (0 ou 1).
export async function deleteScheduleBlock(id) {
    const deleted = await knex('schedule_blocks').where({ id }).del()

    return deleted
}

// RN024 (visão do BARBER): só os bloqueios dele. O barberId vem do token, nunca do body.
export async function listScheduleBlocksByBarber(barberId) {
    const blocks = await knex('schedule_blocks')
        .where({ barber_id: barberId })
        .orderBy('start_datetime')

    return blocks
}

// RN024 + RN018 (visão do ADMIN): todos os bloqueios da barbearia, com o nome do barbeiro.
// Alias "barber_name" porque o JOIN traria "name" sem dizer de quem é.
export async function listScheduleBlocksByBarbershop(barbershopId) {
    const blocks = await knex('schedule_blocks')
        .join('users', 'schedule_blocks.barber_id', '=', 'users.id')
        .where('users.barbershop_id', barbershopId)
        .select('schedule_blocks.*', 'users.name as barber_name')
        .orderBy('schedule_blocks.start_datetime')

    return blocks
}
