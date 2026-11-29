
import {
  buscarHorariosDisponiveis
} from '../services/horariosDisponiveisService.js'

function validarData(data) {
  if (
    typeof data !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data)
  ) {
    return false
  }

  const dataConvertida = new Date(`${data}T00:00:00.000Z`)

  return (
    !Number.isNaN(dataConvertida.getTime()) &&
    dataConvertida.toISOString().slice(0, 10) === data
  )
}

function uuidValido(id) {
  return typeof id === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
}

function obterListaServicos(servicoIds, servicoId) {
  if (servicoIds !== undefined && servicoId !== undefined) {
    return null
  }

  const valor = servicoIds ?? servicoId

  if (Array.isArray(valor)) {
    return valor.flatMap(item =>
      typeof item === 'string' ? item.split(',') : [item]
    ).map(id =>
      typeof id === 'string' ? id.trim() : id
    )
  }

  if (typeof valor === 'string') {
    return valor.split(',').map(id => id.trim())
  }

  return []
}

export async function listarHorariosDisponiveis(req, res) {
  try {
    const { data, servico_ids, servico_id } = req.query

    if (!validarData(data)) {
      return res.status(400).json({
        mensagem: 'Informe uma data válida no formato AAAA-MM-DD'
      })
    }

    const listaServicos = obterListaServicos(
      servico_ids,
      servico_id
    )

    if (!listaServicos || listaServicos.length === 0) {
      return res.status(400).json({
        mensagem: 'Selecione pelo menos um serviço'
      })
    }

    if (listaServicos.some(id => !uuidValido(id))) {
      return res.status(400).json({
        mensagem: 'Um ou mais IDs de serviços são inválidos'
      })
    }

    if (new Set(listaServicos).size !== listaServicos.length) {
      return res.status(400).json({
        mensagem: 'Não selecione o mesmo serviço mais de uma vez'
      })
    }

    const resultado = await buscarHorariosDisponiveis(
      data,
      listaServicos
    )

    return res.status(200).json(resultado)

  } catch (error) {
    console.error('Erro ao buscar horários disponíveis:', error)

    if (error.message === 'DATA_INVALIDA') {
      return res.status(400).json({
        mensagem: 'Data inválida. Use AAAA-MM-DD'
      })
    }

    if (error.message === 'DATA_PASSADA') {
      return res.status(400).json({
        mensagem: 'Não é possível consultar datas passadas'
      })
    }

    if (error.message === 'SERVICO_NAO_DISPONIVEL') {
      return res.status(404).json({
        mensagem: 'Um ou mais serviços não foram encontrados ou estão inativos'
      })
    }

    if (
      error.message === 'SERVICOS_INVALIDOS' ||
      error.message === 'SERVICOS_DUPLICADOS'
    ) {
      return res.status(400).json({
        mensagem: 'A lista de serviços é inválida'
      })
    }

    if (
      error.message === 'DURACAO_INVALIDA' ||
      error.message === 'PRECO_INVALIDO'
    ) {
      return res.status(400).json({
        mensagem: 'Os dados dos serviços estão inválidos'
      })
    }

    if (error.message === 'DURACAO_AGENDAMENTO_INVALIDA') {
      return res.status(500).json({
        mensagem: 'Não foi possível calcular a duração dos agendamentos'
      })
    }

    if (error.message === 'DISPONIBILIDADE_INVALIDA') {
      return res.status(500).json({
        mensagem: 'A configuração dos horários de atendimento está inválida'
      })
    }

    return res.status(500).json({
      mensagem: 'Erro ao consultar horários disponíveis'
    })
  }
}
