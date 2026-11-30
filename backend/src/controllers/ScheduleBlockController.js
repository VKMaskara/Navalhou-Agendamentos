import { createBlock, listBlocks, removeBlock } from '../services/ScheduleBlockService.js'

class ScheduleBlockController {

    // CU11 (bloquear horários) — 201 porque cria um recurso novo
    static async create(req, res) {
        const block = await createBlock(req.body, req.user)
        return res.status(201).json(block)
    }

    // RN024 — o Service decide o que listar conforme o role (ADMIN: barbearia; BARBER: só os seus)
    static async list(req, res) {
        const blocks = await listBlocks(req.user)
        return res.status(200).json(blocks)
    }

    // CU12 (desbloquear horários) — 204: deu certo e não há corpo para devolver
    static async remove(req, res) {
        await removeBlock(req.params.id, req.user)
        return res.status(204).send()
    }
}

export default ScheduleBlockController
