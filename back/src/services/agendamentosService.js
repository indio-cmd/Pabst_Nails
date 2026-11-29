
import { supabase } from '../config/supabase.js'

export async function criarAgendamento(dados) {
  const {
    cliente_id,
    servico_ids,
    data,
    horario
  } = dados

  if (
    !Array.isArray(servico_ids) ||
    servico_ids.length === 0 ||
    servico_ids.some(id => typeof id !== 'string')
  ) {
    throw new Error('SERVICOS_INVALIDOS')
  }

  const { data: agendamento, error } = await supabase.rpc(
    'criar_agendamento_multiplos_servicos',
    {
      p_cliente_id: cliente_id,
      p_servico_ids: servico_ids,
      p_data: data,
      p_horario: horario
    }
  )

  if (error) {
    const mensagem = error.message || ''

    const errosConhecidos = [
      'DADOS_OBRIGATORIOS',
      'SERVICOS_DUPLICADOS',
      'SERVICO_NAO_DISPONIVEL',
      'DATA_PASSADA',
      'HORARIO_PASSADO',
      'HORARIO_INVALIDO',
      'DURACAO_INVALIDA',
      'HORARIO_FORA_DISPONIBILIDADE',
      'HORARIO_BLOQUEADO',
      'HORARIO_OCUPADO',
      'HORARIO_NAO_DISPONIVEL',
      'DURACAO_AGENDAMENTO_INVALIDA'
    ]

    const erroEncontrado = errosConhecidos.find(erro =>
      mensagem.includes(erro)
    )

    if (erroEncontrado) {
      throw new Error(erroEncontrado)
    }

    throw error
  }

  return agendamento
}

export async function listarAgendamentos() {
  const { data, error } = await supabase
    .from('agendamento')
    .select(`
      id,
      data,
      horario,
      status,
      criado_em,
      clientes (
        id,
        nome,
        telefone
      ),
      servicos:servicos!agendamento_servico_id_fkey (
        id,
        nome,
        preco,
        duracao_minutos
      ),
      agendamento_servicos (
        servico_id,
        servico_nome,
        preco,
        duracao_minutos,
        ordem
      )
    `)
    .order('data', { ascending: true })
    .order('horario', { ascending: true })

  if (error) {
    throw error
  }

  return data
}

export async function alterarStatusAgendamento(id, status) {
  const { data, error } = await supabase
    .from('agendamento')
    .update({ status })
    .eq('id', id)
    .select('*')
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!data) {
    throw new Error('AGENDAMENTO_NAO_ENCONTRADO')
  }

  return data
}

export async function excluirAgendamentoCancelado(id) {
  const { data, error } = await supabase.rpc(
    'excluir_agendamento_cancelado',
    { p_agendamento_id: id }
  )

  if (error) {
    const mensagem = error.message || ''
    const errosConhecidos = [
      'AGENDAMENTO_NAO_ENCONTRADO',
      'AGENDAMENTO_NAO_CANCELADO'
    ]
    const erroEncontrado = errosConhecidos.find(codigo =>
      mensagem.includes(codigo)
    )

    if (erroEncontrado) {
      throw new Error(erroEncontrado)
    }

    throw error
  }

  return data
}
