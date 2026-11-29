
import { supabase } from '../config/supabase.js'

export async function listarHorariosAtendimento(data) {
  const { data: horarios, error } = await supabase
    .from('horarios_atendimento')
    .select('id, data, horario, criado_em')
    .eq('data', data)
    .order('horario', { ascending: true })

  if (error) throw error

  return horarios
}

export async function adicionarHorarioAtendimento(data, horario) {
  const { data: resultado, error } = await supabase.rpc(
    'adicionar_horario_atendimento',
    {
      p_data: data,
      p_horario: horario
    }
  )

  if (error) {
    const mensagem = error.message || ''

    if (mensagem.includes('HORARIO_DUPLICADO')) {
      throw new Error('HORARIO_DUPLICADO')
    }

    if (mensagem.includes('DATA_PASSADA')) {
      throw new Error('DATA_PASSADA')
    }

    if (mensagem.includes('HORARIO_PASSADO')) {
      throw new Error('HORARIO_PASSADO')
    }

    if (mensagem.includes('HORARIO_INVALIDO')) {
      throw new Error('HORARIO_INVALIDO')
    }

    throw error
  }

  return resultado
}

export async function removerHorarioAtendimento(id) {
  const { data, error } = await supabase.rpc(
    'remover_horario_atendimento',
    {
      p_id: id
    }
  )

  if (error) {
    const mensagem = error.message || ''

    if (mensagem.includes('HORARIO_NAO_ENCONTRADO')) {
      throw new Error('HORARIO_NAO_ENCONTRADO')
    }

    if (mensagem.includes('HORARIO_COM_AGENDAMENTO')) {
      throw new Error('HORARIO_COM_AGENDAMENTO')
    }

    throw error
  }

  if (!data) {
    throw new Error('HORARIO_NAO_ENCONTRADO')
  }

  return { id: data }
}
