import knex from '../database/connection.js'

export async function findBusinessHoursByBarbershop(barbershopId) {
    const businessHours = await knex('business_hours')
        .where({ barbershop_id: barbershopId })
        .orderBy('day_of_week') // domingo (0) → sábado (6)

    return businessHours
}

export async function upsertBusinessHour(barbershopId, dayOfWeek, data) {
    const businessHour = {
        barbershop_id: barbershopId,
        day_of_week: dayOfWeek,
        open_time: data.open_time,
        close_time: data.close_time,
        closed: data.closed
    }

    // Insere; se já existir linha com (barbershop_id, day_of_week), atualiza.
    // As colunas do onConflict são exatamente as do UNIQUE da migration.
    const [savedBusinessHour] = await knex('business_hours')
        .insert(businessHour)
        .onConflict(['barbershop_id', 'day_of_week'])
        .merge()
        .returning('*')

    return savedBusinessHour
}