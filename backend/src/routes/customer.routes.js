import { Router } from 'express'
import CustomerController from '../controllers/CustomerController.js'
import authMiddleware from '../middlewares/authMiddleware.js'
import roleMiddleware from '../middlewares/roleMiddleware.js'
import {
    customerIdValidator,
    updateCustomerValidator
} from '../validators/customer/customerValidator.js'

const router = Router()

// Todas as rotas exigem login E perfil ADMIN (CU19: gerenciar clientes é do proprietário).
// O BARBER enxerga os dados do cliente pela agenda dele (RN006), não por aqui.
// O cliente não tem login (RN002), então também não existe rota pública de clientes:
// ele é criado automaticamente pelo agendamento, via findOrCreateCustomer.
router.use(authMiddleware)
router.use(roleMiddleware('ADMIN'))

router.get('/', CustomerController.list)
router.get('/:id', customerIdValidator, CustomerController.show)
router.put('/:id', customerIdValidator, updateCustomerValidator, CustomerController.update)

export default router
