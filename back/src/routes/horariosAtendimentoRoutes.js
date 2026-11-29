
import { Router } from 'express'

import {
  buscarHorariosAtendimento,
  cadastrarHorarioAtendimento,
  excluirHorarioAtendimento
} from '../controllers/horariosAtendimentoController.js'

import { verificarAdmin } from '../middlewares/authMiddleware.js'

const router = Router()

router.get('/', verificarAdmin, buscarHorariosAtendimento)

router.post('/', verificarAdmin, cadastrarHorarioAtendimento)

router.delete('/:id', verificarAdmin, excluirHorarioAtendimento)

export default router
