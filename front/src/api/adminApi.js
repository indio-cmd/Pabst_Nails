
import { api } from './client.js'

export const getAppointments = () =>
  api.get('/agendamentos').then(({ data }) => data)

export const updateAppointmentStatus = (id, status) =>
  api.patch(`/agendamentos/${id}/status`, { status })
    .then(({ data }) => data)

export const deleteAppointment = (id) =>
  api.delete(`/agendamentos/${id}`)
    .then(({ data }) => data)

// Disponibilidade antiga
export const getAvailability = () =>
  api.get('/disponibilidade').then(({ data }) => data)

export const updateAvailability = (id, payload) =>
  api.patch(`/disponibilidade/${id}`, payload)
    .then(({ data }) => data)

// Nova agenda por data
export const getScheduledTimes = (date) =>
  api.get('/horarios-atendimento', {
    params: { data: date }
  }).then(({ data }) => data)

export const createScheduledTime = (payload) =>
  api.post('/horarios-atendimento', payload)
    .then(({ data }) => data)

export const deleteScheduledTime = (id) =>
  api.delete(`/horarios-atendimento/${id}`)
    .then(({ data }) => data)

// Bloqueios
export const getBlockedTimes = () =>
  api.get('/horarios-bloqueados').then(({ data }) => data)

export const createBlockedTime = (payload) =>
  api.post('/horarios-bloqueados', payload)
    .then(({ data }) => data)

export const deleteBlockedTime = (id) =>
  api.delete(`/horarios-bloqueados/${id}`)
    .then(({ data }) => data)
