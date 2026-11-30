import { Router } from 'express'
import ScheduleBlockController from '../controllers/ScheduleBlockController.js'
import authMiddleware from '../middlewares/authMiddleware.js'
import {
    createScheduleBlockValidator,
    deleteScheduleBlockValidator
} from '../validators/scheduleBlock/scheduleBlockValidator.js'

const router = Router()

// Todas as rotas exigem login. As regras de quem pode o quê (RN024) e o isolamento
// entre barbearias (RN018) ficam no Service, como nos outros módulos.
router.use(authMiddleware)

router.post('/', createScheduleBlockValidator, ScheduleBlockController.create)
router.get('/', ScheduleBlockController.list)
router.delete('/:id', deleteScheduleBlockValidator, ScheduleBlockController.remove)

export default router
