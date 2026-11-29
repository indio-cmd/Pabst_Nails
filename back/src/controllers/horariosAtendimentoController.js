
import {
  listarHorariosAtendimento,
  adicionarHorarioAtendimento,
  removerHorarioAtendimento
} from '../services/horariosAtendimentoService.js'

function uuidValido(id) {
  return typeof id === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
}

function dataValida(data) {
  if (
    typeof data !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data)
  ) {
    return false
  }

  const convertida = new Date(`${data}T00:00:00.000Z`)

  return !Number.isNaN(convertida.getTime()) &&
    convertida.toISOString().slice(0, 10) === data
}

function horarioValido(horario) {
  return typeof horario === 'string' &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(horario)
}

export async function buscarHorariosAtendimento(req, res) {
  try {
    const { data } = req.query

    if (!dataValida(data)) {
      return res.status(400).json({
        mensagem: 'Informe uma data válida no formato AAAA-MM-DD'
      })
    }

    const horarios = await listarHorariosAtendimento(data)

    return res.status(200).json(horarios)

  } catch (error) {
    console.error('Erro ao consultar horários:', error)

    return res.status(500).json({
      mensagem: 'Erro ao consultar horários'
    })
  }
}

export async function cadastrarHorarioAtendimento(req, res) {
  try {
    if (
      !req.body ||
      typeof req.body !== 'object' ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        mensagem: 'Envie os dados em formato JSON'
      })
    }

    const { data, horario } = req.body

    if (!dataValida(data)) {
      return res.status(400).json({
        mensagem: 'Informe uma data válida'
      })
    }

    if (!horarioValido(horario)) {
      return res.status(400).json({
        mensagem: 'Informe um horário válido no formato HH:MM'
      })
    }

    const resultado = await adicionarHorarioAtendimento(
      data,
      horario
    )

    return res.status(201).json({
      mensagem: 'Horário adicionado com sucesso',
      horario: resultado
    })

  } catch (error) {
    console.error('Erro ao adicionar horário:', error)

    if (error.message === 'HORARIO_DUPLICADO') {
      return res.status(409).json({
        mensagem: 'Esse horário já foi cadastrado'
      })
    }

    if (
      error.message === 'DATA_PASSADA' ||
      error.message === 'HORARIO_PASSADO'
    ) {
      return res.status(400).json({
        mensagem: 'Não é possível adicionar um horário no passado'
      })
    }

    if (error.message === 'HORARIO_INVALIDO') {
      return res.status(400).json({
        mensagem: 'Horário inválido'
      })
    }

    return res.status(500).json({
      mensagem: 'Erro ao adicionar horário'
    })
  }
}

export async function excluirHorarioAtendimento(req, res) {
  try {
    const { id } = req.params

    if (!uuidValido(id)) {
      return res.status(400).json({
        mensagem: 'ID do horário inválido'
      })
    }

    const resultado = await removerHorarioAtendimento(id)

    return res.status(200).json({
      mensagem: 'Horário removido com sucesso',
      id: resultado.id
    })

  } catch (error) {
    console.error('Erro ao remover horário:', error)

    if (error.message === 'HORARIO_NAO_ENCONTRADO') {
      return res.status(404).json({
        mensagem: 'Horário não encontrado'
      })
    }

    if (error.message === 'HORARIO_COM_AGENDAMENTO') {
      return res.status(409).json({
        mensagem: 'Não é possível remover um horário que possui agendamento ativo'
      })
    }

    return res.status(500).json({
      mensagem: 'Erro ao remover horário'
    })
  }
}
