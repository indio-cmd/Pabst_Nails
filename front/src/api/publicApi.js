import { api } from './client.js'

export const getServices = () => api.get('/servicos').then(({ data }) => data)

export const createClient = (payload) =>
  api.post('/clientes', payload).then(({ data }) => data)

export const getAvailableTimes = (data, servico_id) =>
  api.get('/horarios-disponiveis', { params: { data, servico_id } })
    .then(({ data: result }) => result)

export const createAppointment = (payload) =>
  api.post('/agendamentos', payload).then(({ data }) => data)
