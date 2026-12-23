import {
    createCustomer,
    findCustomerById,
    findCustomerByPhone,
    listCustomersByBarbershop,
    updateCustomer
} from '../repositories/CustomerRepository.js'
import AppError from '../utils/AppError.js'
import { normalizePhone } from '../utils/phone.js'

const UNIQUE_VIOLATION = '23505' // código do Postgres para violação de UNIQUE

// RN001 + RN002 + RN003: usada pelo módulo de Appointments.
// O cliente não tem login nem cadastro prévio: ele é identificado pelo telefone.
// Se já existe um cliente com esse telefone na barbearia, reaproveita; se não, cria.
// Quem chama (Appointments) já validou nome, telefone e e-mail (RN003).
//
// Decisão: para um cliente que já existe, NÃO sobrescrevemos nome/e-mail com os dados
// do novo agendamento. Quem corrige o cadastro é o ADMIN (editCustomer).
export async function findOrCreateCustomer(barbershopId, data) {
    // O telefone é limpo AQUI (só dígitos): este é o ponto por onde o dado sempre passa,
    // venha da edição do ADMIN ou de um agendamento. Assim o UNIQUE da RN001 nunca é
    // enganado por "(11) 99999-0000" contra "11999990000".
    const phone = normalizePhone(data.phone)

    const existing = await findCustomerByPhone(barbershopId, phone)

    if (existing) {
        return existing
    }

    try {
        return await createCustomer({
            barbershop_id: barbershopId,
            name: data.name.trim(),
            phone,
            email: data.email.trim(),
            notes: data.notes ?? null
        })
    } catch (error) {
        // Corrida: dois agendamentos do mesmo telefone ao mesmo tempo. Os dois não acharam
        // o cliente, os dois tentaram criar, e o UNIQUE do banco barrou o segundo.
        // Nesse caso o cliente já existe agora: é só buscar.
        if (error.code === UNIQUE_VIOLATION) {
            return await findCustomerByPhone(barbershopId, phone)
        }

        throw error
    }
}

// CU19: o ADMIN lista os clientes da barbearia (a rota já restringe a ADMIN).
// `search` é opcional e procura no nome OU no telefone.
export async function listCustomers(barbershopId, search) {
    const text = typeof search === 'string' ? search.trim() : ''

    // Sem busca: lista tudo
    if (!text) {
        return await listCustomersByBarbershop(barbershopId)
    }

    // O banco guarda o telefone só com dígitos. Então, para achar "(11) 9888",
    // procuramos "119888" no telefone. O nome continua sendo procurado com o texto original.
    // Se não houver nenhum dígito (ex.: "maria"), phoneTerm fica vazio e o Repository
    // ignora o telefone. Isso evita um "%%" que casaria com todos os clientes.
    return await listCustomersByBarbershop(barbershopId, {
        nameTerm: text,
        phoneTerm: normalizePhone(text)
    })
}

// CU19: consulta de um cliente. RN018: de outra barbearia é 404.
export async function getCustomer(id, barbershopId) {
    const customer = await findCustomerById(id, barbershopId)

    if (!customer) {
        throw AppError('Customer not found', 404)
    }

    return customer
}

// CU19: o ADMIN corrige dados do cliente (nome, e-mail, telefone, observações).
export async function editCustomer(id, barbershopId, data) {
    // 1. o cliente existe nesta barbearia? (se não, getCustomer já lança 404)
    const customer = await getCustomer(id, barbershopId)

    // 2. monta só os campos que vieram
    const fields = {}

    if (data.name !== undefined) fields.name = data.name.trim()
    if (data.email !== undefined) fields.email = data.email.trim()
    if (data.notes !== undefined) fields.notes = data.notes

    // 3. telefone novo: limpa e, só se for DIFERENTE do atual, checa se já está em uso (RN001).
    //    Mandar o próprio telefone do cliente não é conflito: a busca acharia ele mesmo.
    if (data.phone !== undefined) {
        const phone = normalizePhone(data.phone)

        if (phone !== customer.phone) {
            const phoneOwner = await findCustomerByPhone(barbershopId, phone)

            if (phoneOwner) {
                throw AppError('Phone already registered for another customer', 409)
            }

            fields.phone = phone
        }
    }

    // 4. grava. O UNIQUE do banco é a garantia final: se outro cliente pegou o telefone
    //    entre a checagem e o update, o erro 23505 vira o mesmo 409.
    try {
        return await updateCustomer(id, barbershopId, fields)
    } catch (error) {
        if (error.code === UNIQUE_VIOLATION) {
            throw AppError('Phone already registered for another customer', 409)
        }

        throw error
    }
}
