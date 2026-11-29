
import { supabase } from '../config/supabase.js'

function converterHorario(horario) {
  const [horas, minutos, segundos = 0] = horario.split(':').map(Number)

  return horas * 60 + minutos + segundos / 60
}

function formatarHorario(minutos) {
  const horas = String(Math.floor(minutos / 60)).padStart(2, '0')
  const minutosRestantes = String(minutos % 60).padStart(2, '0')

  return `${horas}:${minutosRestantes}`
}

function validarData(data) {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false
  }

  const convertida = new Date(`${data}T00:00:00.000Z`)

  return !Number.isNaN(convertida.getTime()) &&
    convertida.toISOString().slice(0, 10) === data
}

function uuidValido(id) {
  return typeof id === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
}

function obterHorarioAtual() {
  const agora = new Date()

  const partesData = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(agora)

  const partesHora = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(agora)

  const pegar = (partes, nome) =>
    partes.find(parte => parte.type === nome).value

  return {
    data: `${pegar(partesData, 'year')}-${pegar(partesData, 'month')}-${pegar(partesData, 'day')}`,
    minutos:
      Number(pegar(partesHora, 'hour')) * 60 +
      Number(pegar(partesHora, 'minute'))
  }
}

export async function buscarHorariosDisponiveis(data, servicoIds) {
  const idsSelecionados = Array.isArray(servicoIds)
    ? servicoIds
    : [servicoIds]

  if (
    idsSelecionados.length === 0 ||
    idsSelecionados.some(id => !uuidValido(id))
  ) {
    throw new Error('SERVICOS_INVALIDOS')
  }

  if (new Set(idsSelecionados).size !== idsSelecionados.length) {
    throw new Error('SERVICOS_DUPLICADOS')
  }

  if (!validarData(data)) {
    throw new Error('DATA_INVALIDA')
  }

  const hoje = obterHorarioAtual()

  if (data < hoje.data) {
    throw new Error('DATA_PASSADA')
  }

  // Buscar serviços selecionados
  const { data: servicos, error: erroServicos } = await supabase
    .from('servicos')
    .select('id, nome, preco, duracao_minutos, ativo')
    .in('id', idsSelecionados)
    .eq('ativo', true)

  if (erroServicos) throw erroServicos

  if (servicos.length !== idsSelecionados.length) {
    throw new Error('SERVICO_NAO_DISPONIVEL')
  }

  const servicosSelecionados = idsSelecionados.map(id =>
    servicos.find(servico => servico.id === id)
  )

  // Somar preço e duração
  let duracaoTotal = 0
  let precoTotalCentavos = 0

  for (const servico of servicosSelecionados) {
    const duracao = Number(servico.duracao_minutos)
    const preco = Number(servico.preco)

    if (!Number.isInteger(duracao) || duracao <= 0) {
      throw new Error('DURACAO_INVALIDA')
    }

    if (!Number.isFinite(preco) || preco < 0) {
      throw new Error('PRECO_INVALIDO')
    }

    duracaoTotal += duracao
    precoTotalCentavos += Math.round(preco * 100)
  }

  if (duracaoTotal > 1440) {
    throw new Error('DURACAO_INVALIDA')
  }

  // Buscar somente os horários cadastrados pela administradora
  const { data: horariosCadastrados, error: erroHorarios } = await supabase
    .from('horarios_atendimento')
    .select('id, data, horario')
    .eq('data', data)
    .order('horario', { ascending: true })

  if (erroHorarios) throw erroHorarios

  if (!horariosCadastrados.length) {
    return {
      data,
      servicos: servicosSelecionados,
      servico: servicosSelecionados.map(item => item.nome).join(' + '),
      preco_total: precoTotalCentavos / 100,
      duracao_minutos: duracaoTotal,
      horarios_disponiveis: []
    }
  }

  // Buscar bloqueios da data
  const { data: bloqueios, error: erroBloqueios } = await supabase
    .from('horarios_bloqueados')
    .select('horario_inicio, horario_fim')
    .eq('data', data)

  if (erroBloqueios) throw erroBloqueios

  // Buscar agendamentos existentes
  const { data: agendamentos, error: erroAgendamentos } = await supabase
    .from('agendamento')
    .select('id, horario, servico_id, status')
    .eq('data', data)

  if (erroAgendamentos) throw erroAgendamentos

  const agendamentosAtivos = agendamentos.filter(item =>
    String(item.status).toLowerCase() !== 'cancelado'
  )

  // Buscar serviços registrados em cada agendamento
  const idsAgendamentos = agendamentosAtivos.map(item => item.id)

  let registrosServicos = []

  if (idsAgendamentos.length > 0) {
    const { data, error } = await supabase
      .from('agendamento_servicos')
      .select('agendamento_id, duracao_minutos')
      .in('agendamento_id', idsAgendamentos)

    if (error) throw error

    registrosServicos = data
  }

  // Calcular duração de cada agendamento
  const mapaDuracoes = new Map()

  for (const item of registrosServicos) {
    const duracao = Number(item.duracao_minutos)

    if (!Number.isInteger(duracao) || duracao <= 0) {
      throw new Error('DURACAO_AGENDAMENTO_INVALIDA')
    }

    mapaDuracoes.set(
      item.agendamento_id,
      (mapaDuracoes.get(item.agendamento_id) || 0) + duracao
    )
  }

  // Compatibilidade com agendamentos antigos
  const agendamentosAntigos = agendamentosAtivos.filter(item =>
    !mapaDuracoes.has(item.id)
  )

  if (agendamentosAntigos.length > 0) {
    const idsAntigos = [
      ...new Set(agendamentosAntigos.map(item => item.servico_id))
    ]

    const { data: servicosAntigos, error } = await supabase
      .from('servicos')
      .select('id, duracao_minutos')
      .in('id', idsAntigos)

    if (error) throw error

    const mapaServicosAntigos = new Map(
      servicosAntigos.map(item => [
        item.id,
        Number(item.duracao_minutos)
      ])
    )

    for (const agendamento of agendamentosAntigos) {
      const duracao = mapaServicosAntigos.get(agendamento.servico_id)

      if (!Number.isInteger(duracao) || duracao <= 0) {
        throw new Error('DURACAO_AGENDAMENTO_INVALIDA')
      }

      mapaDuracoes.set(agendamento.id, duracao)
    }
  }

  // Calcular horários ocupados
  const horariosOcupados = agendamentosAtivos.map(item => {
    const duracao = mapaDuracoes.get(item.id)

    if (!Number.isInteger(duracao) || duracao <= 0) {
      throw new Error('DURACAO_AGENDAMENTO_INVALIDA')
    }

    const inicio = converterHorario(item.horario)

    return {
      inicio,
      fim: inicio + duracao
    }
  })

  // Calcular bloqueios
  const horariosBloqueados = bloqueios.map(item => ({
    inicio: converterHorario(item.horario_inicio),
    fim: converterHorario(item.horario_fim)
  }))

  // Filtrar somente os horários cadastrados que estão livres
  const horariosDisponiveis = horariosCadastrados.filter(item => {
    const inicio = converterHorario(item.horario)
    const fim = inicio + duracaoTotal

    if (!Number.isInteger(inicio) || fim > 1440) {
      return false
    }

    // Não oferecer horários passados
    if (data === hoje.data && inicio <= hoje.minutos) {
      return false
    }

    // Conferir conflitos com agendamentos
    const ocupado = horariosOcupados.some(item =>
      inicio < item.fim && fim > item.inicio
    )

    // Conferir bloqueios
    const bloqueado = horariosBloqueados.some(item =>
      inicio < item.fim && fim > item.inicio
    )

    return !ocupado && !bloqueado
  })

  return {
    data,
    servicos: servicosSelecionados,
    servico: servicosSelecionados.map(item => item.nome).join(' + '),
    preco_total: precoTotalCentavos / 100,
    duracao_minutos: duracaoTotal,
    horarios_disponiveis: horariosDisponiveis.map(item =>
      item.horario.slice(0, 5)
    )
  }
}
