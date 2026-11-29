
import { api } from './client.js'

export const getServices = () =>
  api.get('/servicos').then(({ data }) => data)

export const createClient = (payload) =>
  api.post('/clientes', payload).then(({ data }) => data)

export const getAvailableTimes = (data, servicoIds) => {
  const params = new URLSearchParams()

  params.append('data', data)

  const ids = Array.isArray(servicoIds)
    ? servicoIds
    : [servicoIds]

  ids.forEach(id => {
    params.append('servico_ids', id)
  })

  return api.get('/horarios-disponiveis', { params })
    .then(({ data: result }) => result)
}

export const createAppointment = (payload) =>
  api.post('/agendamentos', payload).then(({ data }) => data)
