import { Router } from 'express'

import {
  cadastrarAgendamento,
  buscarAgendamentos,
  atualizarStatus,
  excluirAgendamento
} from '../controllers/agendamentosController.js'

import { verificarAdmin } from '../middlewares/authMiddleware.js'

const router = Router()

router.get('/', verificarAdmin, buscarAgendamentos)

router.post('/', cadastrarAgendamento)

router.patch('/:id/status', verificarAdmin, atualizarStatus)

router.delete('/:id', verificarAdmin, excluirAgendamento)

export default router