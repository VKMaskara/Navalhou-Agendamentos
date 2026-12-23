import knex from "../database/connection.js"

// RN018: toda busca e alteração recebe o barbershopId, para um cliente de outra
// barbearia nunca ser lido nem editado. Um id de outra barbearia simplesmente "não existe".

// ---- CRIA UM CLIENTE ----
export async function createCustomer(customerData) {
    const [createdCustomer] = await knex("customers").insert(customerData).returning('*')
    return createdCustomer
}

// ---- BUSCA UM CLIENTE POR ID (dentro da barbearia) ----
export async function findCustomerById(id, barbershopId) {
    const customer = await knex('customers')
        .where({ id, barbershop_id: barbershopId })
        .first()
    return customer
}

// ---- BUSCA UM CLIENTE POR TELEFONE (dentro da barbearia) ----
// RN001: o telefone só é único DENTRO da barbearia. Sem o barbershop_id aqui,
// poderia voltar o cliente de outra barbearia com o mesmo número.
// O phone chega já normalizado (só dígitos) pelo Service.
export async function findCustomerByPhone(barbershopId, phone) {
    const customer = await knex('customers')
        .where({ barbershop_id: barbershopId, phone })
        .first()
    return customer
}

// ---- LISTA OS CLIENTES DA BARBEARIA (CU19) ----
// A busca é opcional e chega JÁ TRATADA pelo Service, em dois pedaços:
//   nameTerm  → texto digitado, procurado no nome
//   phoneTerm → só os dígitos do que foi digitado, procurado no telefone
// Qualquer um dos dois pode vir vazio; o Repository só aplica o que veio.
export async function listCustomersByBarbershop(barbershopId, { nameTerm, phoneTerm } = {}) {
    const query = knex('customers')
        .where({ barbershop_id: barbershopId })
        .orderBy('name')

    if (nameTerm || phoneTerm) {
        // O where com função AGRUPA as condições entre parênteses:
        //   barbearia AND (nome OU telefone)
        // Sem o agrupamento, o OR escaparia do filtro de barbearia (RN018).
        query.where((builder) => {
            if (nameTerm) {
                // % e _ são curingas do LIKE; escapamos para o texto valer literalmente
                const escaped = nameTerm.replace(/[\\%_]/g, '\\$&')
                builder.whereRaw('name ILIKE ?', [`%${escaped}%`])
            }

            if (phoneTerm) {
                // só dígitos: não há curinga para escapar
                builder.orWhere('phone', 'like', `%${phoneTerm}%`)
            }
        })
    }

    return await query
}

// ---- ATUALIZA UM CLIENTE ----
// Só mexe se o cliente for da barbearia informada, e renova o updated_at
// (a coluna só tem valor automático na criação).
export async function updateCustomer(id, barbershopId, customerData) {
    const [updatedCustomer] = await knex("customers")
        .where({ id, barbershop_id: barbershopId })
        .update({ ...customerData, updated_at: knex.fn.now() })
        .returning('*')
    return updatedCustomer
}