import { Router } from 'express'
import BusinessHoursController from '../controllers/BusinessHoursController.js'
import authMiddleware from '../middlewares/authMiddleware.js'
import { setBusinessHourValidator } from '../validators/businessHours/businessHoursValidator.js'

const router = Router()

// Todas as rotas exigem login; a checagem de ADMIN (RN020) está dentro do Service
router.use(authMiddleware)

router.get('/', BusinessHoursController.list)
router.put('/:dayOfWeek', setBusinessHourValidator, BusinessHoursController.set)

export default router