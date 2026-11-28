
import { supabase } from '../config/supabase.js'

export async function listarBloqueios() {
  const { data, error } = await supabase
    .from('horarios_bloqueados')
    .select('id, data, horario_inicio, horario_fim, motivo')
    .order('data', { ascending: true })
    .order('horario_inicio', { ascending: true })

  if (error) throw error

  return data
}

export async function criarBloqueio(dados) {
  const { data, error } = await supabase.rpc(
    'criar_bloqueio_horario',
    {
      p_data: dados.data,
      p_horario_inicio: dados.horario_inicio,
      p_horario_fim: dados.horario_fim,
      p_motivo: dados.motivo || null
    }
  )

  if (error) {
    const mensagem = error.message || ''

    if (mensagem.includes('BLOQUEIO_CONFLITA_AGENDAMENTO')) {
      throw new Error('BLOQUEIO_CONFLITA_AGENDAMENTO')
    }

    if (mensagem.includes('DURACAO_AGENDAMENTO_INVALIDA')) {
      throw new Error('DURACAO_AGENDAMENTO_INVALIDA')
    }

    if (mensagem.includes('INTERVALO_INVALIDO')) {
      throw new Error('INTERVALO_INVALIDO')
    }

    if (mensagem.includes('DADOS_INVALIDOS')) {
      throw new Error('DADOS_INVALIDOS')
    }

    throw error
  }

  return data
}

export async function removerBloqueio(id) {
  const { data, error } = await supabase.rpc(
    'remover_bloqueio_horario',
    {
      p_id: id
    }
  )

  if (error) {
    const mensagem = error.message || ''

    if (mensagem.includes('BLOQUEIO_NAO_ENCONTRADO')) {
      throw new Error('BLOQUEIO_NAO_ENCONTRADO')
    }

    throw error
  }

  if (!data) {
    throw new Error('BLOQUEIO_NAO_ENCONTRADO')
  }

  return {
    id: data
  }
}
