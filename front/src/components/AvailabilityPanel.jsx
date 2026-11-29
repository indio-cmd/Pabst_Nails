
import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Clock3, Plus, Trash2 } from 'lucide-react'

import {
  getScheduledTimes,
  createScheduledTime,
  deleteScheduledTime
} from '../api/adminApi.js'

import { getApiError } from '../api/client.js'
import LoadingState from './LoadingState.jsx'
import StatusMessage from './StatusMessage.jsx'

function obterDataAtual() {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date())

  const pegar = (nome) =>
    partes.find(parte => parte.type === nome).value

  return `${pegar('year')}-${pegar('month')}-${pegar('day')}`
}

function formatarData(data) {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

export default function AvailabilityPanel() {
  const [selectedDate, setSelectedDate] = useState(obterDataAtual())
  const [horario, setHorario] = useState('')
  const [horarios, setHorarios] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadTimes = useCallback(async () => {
    if (!selectedDate) return

    try {
      const resultado = await getScheduledTimes(selectedDate)
      setHorarios(resultado)
      setError('')
    } catch (requestError) {
      setError(
        getApiError(requestError, 'Não foi possível carregar os horários.')
      )
    } finally {
      setLoading(false)
    }
  }, [selectedDate])

  useEffect(() => {
    if (!selectedDate) return undefined

    let active = true

    getScheduledTimes(selectedDate)
      .then((resultado) => {
        if (active) {
          setHorarios(resultado)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            getApiError(requestError, 'Não foi possível carregar os horários.')
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [selectedDate])

  function refreshTimes() {
    if (!selectedDate) return
    setLoading(true)
    setError('')
    loadTimes()
  }

  async function handleAddTime(event) {
    event.preventDefault()

    if (!selectedDate || !horario) {
      setError('Selecione uma data e um horário.')
      return
    }

    setSaving(true)
    setLoading(true)
    setError('')
    setMessage('')

    try {
      await createScheduledTime({
        data: selectedDate,
        horario
      })

      setHorario('')
      setMessage('Horário adicionado com sucesso!')

      await loadTimes()

    } catch (requestError) {
      setError(
        getApiError(requestError, 'Não foi possível adicionar o horário.')
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteTime(id) {
    const confirmar = window.confirm(
      'Deseja realmente remover este horário?'
    )

    if (!confirmar) return

    setDeletingId(id)
    setError('')
    setMessage('')

    try {
      await deleteScheduledTime(id)

      setHorarios(items =>
        items.filter(item => item.id !== id)
      )

      setMessage('Horário removido com sucesso!')

    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Não foi possível remover o horário.'
        )
      )
    } finally {
      setDeletingId('')
    }
  }

  return (
    <section className="manual-availability">
      <div className="admin-section-heading">
        <div>
          <p className="eyebrow">Agenda do salão</p>
          <h1>Horários de atendimento</h1>
          <p>
            Escolha uma data e cadastre os horários em que deseja atender.
          </p>
        </div>

        <button
          className="button button-outline"
          type="button"
          onClick={refreshTimes}
          disabled={loading}
        >
          Atualizar lista
        </button>
      </div>

      {message && (
        <StatusMessage type="success">
          {message}
        </StatusMessage>
      )}

      {error && (
        <StatusMessage>
          {error}
        </StatusMessage>
      )}

      <div className="manual-time-card">
        <div className="manual-time-card-heading">
          <CalendarDays size={21} />
          <div>
            <h2>Adicionar horários</h2>
            <p>Os horários serão válidos somente para a data escolhida.</p>
          </div>
        </div>

        <form className="manual-time-form" onSubmit={handleAddTime}>
          <label>
            Data do atendimento

            <input
              type="date"
              value={selectedDate}
              min={obterDataAtual()}
              onChange={event => {
                const nextDate = event.target.value
                setSelectedDate(nextDate)
                setLoading(Boolean(nextDate))
                setError('')
                setMessage('')
                if (!nextDate) setHorarios([])
              }}
              required
            />
          </label>

          <label>
            Horário de início

            <input
              type="time"
              value={horario}
              onChange={event => setHorario(event.target.value)}
              required
            />
          </label>

          <button
            className="button button-primary"
            type="submit"
            disabled={saving || !selectedDate || !horario}
          >
            <Plus size={17} />
            {saving ? 'Adicionando...' : 'Adicionar horário'}
          </button>
        </form>
      </div>

      <div className="manual-time-list-heading">
        <div>
          <p className="eyebrow">Disponibilidade cadastrada</p>
          <h2>Horários de {selectedDate ? formatarData(selectedDate) : ''}</h2>
        </div>

        <span className="manual-time-count">
          {horarios.length} {horarios.length === 1 ? 'horário' : 'horários'}
        </span>
      </div>

      {loading && (
        <LoadingState label="Carregando horários..." />
      )}

      {!loading && horarios.length === 0 && (
        <div className="empty-state admin-empty">
          <span>
            <Clock3 size={24} />
          </span>
          <h2>Nenhum horário cadastrado</h2>
          <p>
            Escolha um horário acima para começar a montar a agenda deste dia.
          </p>
        </div>
      )}

      {!loading && horarios.length > 0 && (
        <div className="manual-time-list">
          {horarios.map(item => (
            <div className="manual-time-item" key={item.id}>
              <div className="manual-time-info">
                <span className="manual-time-icon">
                  <Clock3 size={20} />
                </span>

                <div>
                  <strong>
                    {String(item.horario).slice(0, 5)}
                  </strong>
                  <span>Horário de início disponível</span>
                </div>
              </div>

              <button
                className="icon-action"
                type="button"
                onClick={() => handleDeleteTime(item.id)}
                disabled={deletingId === item.id}
                title="Remover horário"
              >
                <Trash2 size={16} />
                {deletingId === item.id ? 'Removendo...' : 'Remover'}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
