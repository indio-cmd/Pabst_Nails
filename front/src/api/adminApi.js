import { api } from './client.js'

export const getAppointments = () =>
  api.get('/agendamentos').then(({ data }) => data)

export const updateAppointmentStatus = (id, status) =>
  api.patch(`/agendamentos/${id}/status`, { status })
    .then(({ data }) => data)

export const getAvailability = () =>
  api.get('/disponibilidade').then(({ data }) => data)

export const updateAvailability = (id, payload) =>
  api.patch(`/disponibilidade/${id}`, payload).then(({ data }) => data)

export const getBlockedTimes = () =>
  api.get('/horarios-bloqueados').then(({ data }) => data)

export const createBlockedTime = (payload) =>
  api.post('/horarios-bloqueados', payload).then(({ data }) => data)

export const deleteBlockedTime = (id) =>
  api.delete(`/horarios-bloqueados/${id}`).then(({ data }) => data)
