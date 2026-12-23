import { listCustomers, getCustomer, editCustomer } from '../services/CustomerService.js'

class CustomerController {

    // CU19 — GET /api/customers?search=maria  (search é opcional: nome ou telefone)
    static async list(req, res) {
        const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''

        const customers = await listCustomers(req.user.barbershop_id, search)
        return res.status(200).json(customers)
    }

    // CU19 — GET /api/customers/:id
    static async show(req, res) {
        const customer = await getCustomer(req.params.id, req.user.barbershop_id)
        return res.status(200).json(customer)
    }

    // CU19 — PUT /api/customers/:id
    static async update(req, res) {
        const customer = await editCustomer(req.params.id, req.user.barbershop_id, req.body)
        return res.status(200).json(customer)
    }
}

export default CustomerController
