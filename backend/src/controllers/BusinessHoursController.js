import { listBusinessHours, setBusinessHour } from '../services/BusinessHoursService.js'

class BusinessHoursController {

    static async list(req, res) {
        const businessHours = await listBusinessHours(req.user)
        return res.status(200).json(businessHours)
    }

    static async set(req, res) {
        // o validator já garantiu que é um dígito de 0 a 6; aqui vira número
        const dayOfWeek = Number(req.params.dayOfWeek)
        const businessHour = await setBusinessHour(dayOfWeek, req.body, req.user)
        return res.status(200).json(businessHour)
    }
}

export default BusinessHoursController