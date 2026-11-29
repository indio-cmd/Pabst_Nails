import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Clock3, Plus, Trash2 } from 'lucide-react'
import { createBlockedTime, deleteBlockedTime, getBlockedTimes } from '../api/adminApi.js'
import { getApiError } from '../api/client.js'
import LoadingState from './LoadingState.jsx'
import StatusMessage from './StatusMessage.jsx'

function displayDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'UTC' })
    .format(new Date(`${value}T12:00:00Z`))
}

export default function BlockedTimesPanel() {
  const [blocks, setBlocks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [removingId, setRemovingId] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [reason, setReason] = useState('')
  const [fullDay, setFullDay] = useState(false)

  const loadBlocks = useCallback(async () => {
    try {
      setBlocks(await getBlockedTimes())
      setError('')
    } catch (requestError) {
      setError(getApiError(requestError, 'Não foi possível carregar os bloqueios.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    getBlockedTimes()
      .then((result) => {
        if (active) {
          setBlocks(result)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiError(requestError, 'Não foi possível carregar os bloqueios.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function refreshBlocks() {
    setLoading(true)
    setError('')
    loadBlocks()
  }

  async function handleCreate(event) {
    event.preventDefault()
    setSaving(true)
    setLoading(true)
    setError('')
    setMessage('')
    const payload = {
      data: date,
      ...(fullDay ? { dia_inteiro: true } : { horario_inicio: startTime, horario_fim: endTime }),
      ...(reason.trim() ? { motivo: reason.trim() } : {}),
    }
    try {
      await createBlockedTime(payload)
      setMessage('Bloqueio criado com sucesso.')
      setDate('')
      setStartTime('')
      setEndTime('')
      setReason('')
      setFullDay(false)
      await loadBlocks()
    } catch (requestError) {
      setError(getApiError(requestError, 'Não foi possível criar o bloqueio.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(block) {
    if (!window.confirm(`Remover o bloqueio de ${displayDate(block.data)}?`)) return
    setRemovingId(block.id)
    setError('')
    setMessage('')
    try {
      await deleteBlockedTime(block.id)
      setBlocks((items) => items.filter((item) => item.id !== block.id))
      setMessage('Bloqueio removido.')
    } catch (requestError) {
      setError(getApiError(requestError, 'Não foi possível remover o bloqueio.'))
    } finally {
      setRemovingId('')
    }
  }

  return (
    <section>
      <div className="admin-section-heading">
        <div><p className="eyebrow">Exceções da agenda</p><h1>Horários bloqueados</h1><p>Cadastre pausas, folgas ou períodos indisponíveis.</p></div>
        <button className="button button-outline" type="button" onClick={refreshBlocks} disabled={loading}>Atualizar lista</button>
      </div>
      <StatusMessage type="success">{message}</StatusMessage>
      {error && <StatusMessage>{error}</StatusMessage>}
      <form className="block-form" onSubmit={handleCreate}>
        <h2>Novo bloqueio</h2>
        <div className="block-form-grid">
          <label className="field-label">Data<input className="text-input" type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label>
          {!fullDay && <>
            <label className="field-label">Início<input className="text-input" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required /></label>
            <label className="field-label">Fim<input className="text-input" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} required /></label>
          </>}
          <label className="field-label block-reason">Motivo (opcional)<input className="text-input" type="text" value={reason} onChange={(event) => setReason(event.target.value)} /></label>
        </div>
        <div className="block-form-bottom">
          <label className="availability-toggle"><input type="checkbox" checked={fullDay} onChange={(event) => setFullDay(event.target.checked)} /><span /><CalendarDays size={14} /> Dia inteiro</label>
          <button className="button button-dark" type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Criar bloqueio'} <Plus size={16} /></button>
        </div>
      </form>

      <div className="block-list-heading"><h2>Bloqueios cadastrados</h2><span>{blocks.length}</span></div>
      {loading && <LoadingState label="Carregando bloqueios..." />}
      {!loading && !error && blocks.length === 0 && (
        <div className="empty-state admin-empty"><span><CalendarDays size={23} /></span><h2>Nenhum bloqueio</h2><p>A agenda não possui períodos bloqueados.</p></div>
      )}
      {!loading && blocks.length > 0 && (
        <div className="blocked-list">
          {blocks.map((block) => {
            const allDay = String(block.horario_inicio).startsWith('00:00') && String(block.horario_fim).startsWith('23:59')
            return (
              <article className="blocked-row" key={block.id}>
                <span className="blocked-icon"><CalendarDays size={17} /></span>
                <div className="blocked-info"><strong>{displayDate(block.data)}</strong><span><Clock3 size={13} /> {allDay ? 'Dia inteiro' : `${String(block.horario_inicio).slice(0, 5)} – ${String(block.horario_fim).slice(0, 5)}`}</span>{block.motivo && <small>{block.motivo}</small>}</div>
                <button className="icon-button delete-block" type="button" aria-label={`Remover bloqueio de ${displayDate(block.data)}`} disabled={removingId === block.id} onClick={() => handleDelete(block)}><Trash2 size={16} /></button>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
