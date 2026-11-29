import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Check, Clock3, Phone, UserRound, X } from 'lucide-react'
import { getAppointments, updateAppointmentStatus } from '../api/adminApi.js'
import { getApiError } from '../api/client.js'
import LoadingState from './LoadingState.jsx'
import StatusMessage from './StatusMessage.jsx'

function relatedRecord(value) {
  return Array.isArray(value) ? value[0] : value
}

function displayDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'UTC' })
    .format(new Date(`${value}T12:00:00Z`))
}

export default function AppointmentPanel() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [actionError, setActionError] = useState('')

  const loadAppointments = useCallback(async () => {
    try {
      setAppointments(await getAppointments())
      setError('')
    } catch (requestError) {
      setError(getApiError(requestError, 'Não foi possível carregar os agendamentos.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    getAppointments()
      .then((result) => {
        if (active) {
          setAppointments(result)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiError(requestError, 'Não foi possível carregar os agendamentos.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function refreshAppointments() {
    setLoading(true)
    setError('')
    loadAppointments()
  }

  async function changeStatus(id, status) {
    setUpdatingId(id)
    setActionError('')
    try {
      await updateAppointmentStatus(id, status)
      setAppointments((items) => items.map((item) => item.id === id ? { ...item, status } : item))
    } catch (requestError) {
      setActionError(getApiError(requestError, 'Não foi possível atualizar o agendamento.'))
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <section>
      <div className="admin-section-heading">
        <div><p className="eyebrow">Agenda do salão</p><h1>Agendamentos</h1><p>Consulte e atualize as reservas recebidas.</p></div>
        <button className="button button-outline" type="button" onClick={refreshAppointments} disabled={loading}>Atualizar lista</button>
      </div>
      <StatusMessage>{actionError}</StatusMessage>
      {loading && <LoadingState label="Carregando agendamentos..." />}
      {!loading && error && <StatusMessage>{error}</StatusMessage>}
      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state admin-empty"><span>✳</span><h2>Nenhum agendamento</h2><p>Quando novas reservas forem feitas, elas aparecerão aqui.</p></div>
      )}
      {!loading && !error && appointments.length > 0 && (
        <div className="appointment-list">
          {appointments.map((appointment) => {
            const client = relatedRecord(appointment.clientes)
            const service = relatedRecord(appointment.servicos)
            const currentStatus = String(appointment.status || '').toLowerCase()
            return (
              <article className="appointment-card" key={appointment.id}>
                <div className="appointment-date">
                  <CalendarDays size={16} />
                  <strong>{displayDate(appointment.data)}</strong>
                  <span><Clock3 size={13} /> {appointment.horario}</span>
                </div>
                <div className="appointment-main">
                  <div className="appointment-client"><UserRound size={15} /><strong>{client?.nome || 'Cliente sem nome'}</strong></div>
                  <div className="appointment-meta"><Phone size={13} /> {client?.telefone || 'Telefone não informado'}</div>
                  <div className="appointment-service"><span>Serviço</span>{service?.nome || 'Serviço indisponível'}</div>
                </div>
                <div className="appointment-actions">
                  <span className={`status-pill status-${currentStatus || 'unknown'}`}>{appointment.status || 'Sem status'}</span>
                  {currentStatus !== 'confirmado' && currentStatus !== 'cancelado' && (
                    <button className="icon-action confirm-action" type="button" aria-label="Confirmar agendamento" disabled={updatingId === appointment.id} onClick={() => changeStatus(appointment.id, 'confirmado')}>
                      <Check size={16} /> Confirmar
                    </button>
                  )}
                  {currentStatus !== 'cancelado' && (
                    <button className="icon-action cancel-action" type="button" aria-label="Cancelar agendamento" disabled={updatingId === appointment.id} onClick={() => changeStatus(appointment.id, 'cancelado')}>
                      <X size={16} /> Cancelar
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
