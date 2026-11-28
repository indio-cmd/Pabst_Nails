import { useCallback, useEffect, useState } from 'react'
import { Check, Clock3, Save } from 'lucide-react'
import { getAvailability, updateAvailability } from '../api/adminApi.js'
import { getApiError } from '../api/client.js'
import LoadingState from './LoadingState.jsx'
import StatusMessage from './StatusMessage.jsx'

const DAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']

export default function AvailabilityPanel() {
  const [availability, setAvailability] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  const loadAvailability = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setAvailability(await getAvailability())
    } catch (requestError) {
      setError(getApiError(requestError, 'Não foi possível carregar a disponibilidade.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadAvailability() }, [loadAvailability])

  function updateField(id, field, value) {
    setAvailability((items) => items.map((item) => item.id === id ? { ...item, [field]: value } : item))
  }

  async function saveAvailability(item) {
    setUpdatingId(item.id)
    setMessage('')
    setError('')
    try {
      const result = await updateAvailability(item.id, {
        horario_inicio: item.horario_inicio,
        horario_fim: item.horario_fim,
        ativo: item.ativo,
      })
      setAvailability((items) => items.map((current) =>
        current.id === item.id ? result.disponibilidade : current
      ))
      setMessage(`${DAYS[item.dia_semana] || 'Disponibilidade'} atualizada.`)
    } catch (requestError) {
      setError(getApiError(requestError, 'Não foi possível salvar as alterações.'))
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <section>
      <div className="admin-section-heading">
        <div><p className="eyebrow">Horários do salão</p><h1>Funcionamento</h1><p>Edite os períodos cadastrados para cada dia.</p></div>
        <button className="button button-outline" type="button" onClick={loadAvailability} disabled={loading}>Atualizar lista</button>
      </div>
      <StatusMessage type="success">{message}</StatusMessage>
      {error && <StatusMessage>{error}</StatusMessage>}
      {loading && <LoadingState label="Carregando disponibilidade..." />}
      {!loading && !error && availability.length === 0 && (
        <div className="empty-state admin-empty"><span><Clock3 size={24} /></span><h2>Sem horários cadastrados</h2><p>A API não retornou períodos de funcionamento.</p></div>
      )}
      {!loading && !error && availability.length > 0 && (
        <div className="availability-list">
          {availability.map((item) => (
            <form className={`availability-row${item.ativo ? '' : ' inactive'}`} key={item.id} onSubmit={(event) => { event.preventDefault(); saveAvailability(item) }}>
              <div className="availability-day"><strong>{DAYS[item.dia_semana] || `Dia ${item.dia_semana}`}</strong><span>{item.ativo ? 'Aberto' : 'Fechado'}</span></div>
              <label className="availability-time">Abertura<input aria-label={`Abertura ${DAYS[item.dia_semana]}`} type="time" value={String(item.horario_inicio || '').slice(0, 5)} onChange={(event) => updateField(item.id, 'horario_inicio', event.target.value)} required /></label>
              <label className="availability-time">Fechamento<input aria-label={`Fechamento ${DAYS[item.dia_semana]}`} type="time" value={String(item.horario_fim || '').slice(0, 5)} onChange={(event) => updateField(item.id, 'horario_fim', event.target.value)} required /></label>
              <label className="availability-toggle"><input type="checkbox" checked={Boolean(item.ativo)} onChange={(event) => updateField(item.id, 'ativo', event.target.checked)} /><span><Check size={13} /></span> Ativo</label>
              <button className="icon-action save-action" type="submit" disabled={updatingId === item.id}><Save size={15} /> {updatingId === item.id ? 'Salvando' : 'Salvar'}</button>
            </form>
          ))}
        </div>
      )}
    </section>
  )
}
