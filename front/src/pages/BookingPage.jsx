import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, Flower2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { createAppointment, createClient, getAvailableTimes, getServices } from '../api/publicApi.js'
import { getApiError } from '../api/client.js'
import LoadingState from '../components/LoadingState.jsx'
import StatusMessage from '../components/StatusMessage.jsx'

function getTodayInSalonTimeZone() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}`
}

function formatDate(date) {
  if (!date) return ''
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(`${date}T12:00:00Z`))
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export default function BookingPage() {
  const [searchParams] = useSearchParams()
  const [services, setServices] = useState([])
  const [serviceId, setServiceId] = useState(searchParams.get('servico_id') || '')
  const [loadingServices, setLoadingServices] = useState(true)
  const [servicesError, setServicesError] = useState('')
  const [date, setDate] = useState('')
  const [times, setTimes] = useState([])
  const [loadingTimes, setLoadingTimes] = useState(false)
  const [timesError, setTimesError] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [clientId, setClientId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [confirmation, setConfirmation] = useState(null)

  const service = services.find((item) => item.id === serviceId)

  useEffect(() => {
    let active = true
    getServices()
      .then((result) => {
        if (active) setServices(result)
      })
      .catch((error) => {
        if (active) setServicesError(getApiError(error, 'Não foi possível carregar os serviços.'))
      })
      .finally(() => {
        if (active) setLoadingServices(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    setSelectedTime('')
    setTimes([])
    setTimesError('')
    if (!serviceId || !date) return undefined

    let active = true
    setLoadingTimes(true)
    getAvailableTimes(date, serviceId)
      .then((result) => {
        if (active) setTimes(result.horarios_disponiveis)
      })
      .catch((error) => {
        if (active) setTimesError(getApiError(error, 'Não foi possível consultar os horários.'))
      })
      .finally(() => {
        if (active) setLoadingTimes(false)
      })
    return () => { active = false }
  }, [date, serviceId])

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')
    setSubmitting(true)

    try {
      let savedClientId = clientId
      if (!savedClientId) {
        const clientResult = await createClient({ nome: name.trim(), telefone: phone.trim() })
        savedClientId = clientResult.cliente.id
        setClientId(savedClientId)
      }

      const result = await createAppointment({
        cliente_id: savedClientId,
        servico_id: serviceId,
        data: date,
        horario: selectedTime,
      })
      setConfirmation(result.agendamento)
    } catch (error) {
      const message = getApiError(error)
      if (message === 'Esse telefone já está cadastrado') {
        setSubmitError('Este telefone já está cadastrado. O sistema não oferece busca de clientes existentes; entre em contato com o salão para concluir seu agendamento.')
      } else {
        setSubmitError(message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmation) {
    return (
      <section className="booking-page">
        <div className="container confirmation-card">
          <span className="confirmation-icon"><Check size={30} /></span>
          <p className="eyebrow">Seu momento está reservado</p>
          <h1>Agendamento<br /><em>realizado.</em></h1>
          <p className="confirmation-copy">Obrigada, {name}. Aqui estão os detalhes do seu horário:</p>
          <div className="confirmation-details">
            <div><span>Serviço</span><strong>{service?.nome}</strong></div>
            <div><span>Data</span><strong>{formatDate(date)}</strong></div>
            <div><span>Horário</span><strong>{confirmation.horario || selectedTime}</strong></div>
          </div>
          <Link className="button button-dark" to="/">Voltar ao início <ArrowRight size={16} /></Link>
        </div>
      </section>
    )
  }

  return (
    <div className="booking-page">
      <section className="page-hero booking-hero">
        <div className="container">
          <Link className="back-link" to="/servicos"><ArrowLeft size={15} /> Serviços</Link>
          <p className="eyebrow"><Flower2 size={14} /> Reserve um tempo para você</p>
          <h1>Agende seu<br /><em>momento.</em></h1>
          <p className="page-lead">Escolha seu serviço, encontre o melhor horário e deixe o resto com a gente.</p>
        </div>
      </section>
      <section className="container booking-layout">
        <form className="booking-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <div className="form-section-title"><span>01</span><div><h2>Escolha seu serviço</h2><p>O que vamos fazer por você?</p></div></div>
            {loadingServices && <LoadingState label="Carregando serviços..." />}
            {servicesError && <StatusMessage>{servicesError}</StatusMessage>}
            {!loadingServices && !servicesError && services.length === 0 && <p className="empty-note">Nenhum serviço disponível agora.</p>}
            {!loadingServices && services.length > 0 && (
              <div className="booking-service-options">
                {services.map((item) => (
                  <label className={`booking-service-option${serviceId === item.id ? ' selected' : ''}`} key={item.id}>
                    <input type="radio" name="service" value={item.id} checked={serviceId === item.id} onChange={() => setServiceId(item.id)} required />
                    <span className="radio-mark" />
                    <span className="booking-service-copy"><strong>{item.nome}</strong><small>{item.duracao_minutos} min</small></span>
                    <strong className="booking-service-price">{currency.format(Number(item.preco))}</strong>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="form-section">
            <div className="form-section-title"><span>02</span><div><h2>Escolha a data e o horário</h2><p>Disponibilidade atualizada pela agenda do salão.</p></div></div>
            <label className="field-label" htmlFor="booking-date">Data</label>
            <div className="date-field"><CalendarDays size={18} /><input id="booking-date" type="date" min={getTodayInSalonTimeZone()} value={date} onChange={(event) => setDate(event.target.value)} required /></div>
            {loadingTimes && <LoadingState label="Consultando horários..." />}
            {timesError && <StatusMessage>{timesError}</StatusMessage>}
            {date && serviceId && !loadingTimes && !timesError && times.length === 0 && (
              <p className="empty-note slots-empty">Não há horários disponíveis para esta data e serviço. Tente outro dia.</p>
            )}
            {times.length > 0 && !loadingTimes && !timesError && (
              <div className="time-grid" aria-label="Horários disponíveis">
                {times.map((time) => (
                  <button
                    className={`time-option${selectedTime === time ? ' selected' : ''}`}
                    key={time}
                    type="button"
                    aria-pressed={selectedTime === time}
                    onClick={() => setSelectedTime(time)}
                  ><Clock3 size={14} /> {time}</button>
                ))}
              </div>
            )}
          </div>

          <div className="form-section">
            <div className="form-section-title"><span>03</span><div><h2>Seus dados</h2><p>Precisamos deles para confirmar sua reserva.</p></div></div>
            <div className="fields-row">
              <label className="field-label">Nome completo
                <input className="text-input" type="text" name="nome" autoComplete="name" minLength="2" maxLength="100" value={name} onChange={(event) => setName(event.target.value)} required />
              </label>
              <label className="field-label">Telefone
                <input className="text-input" type="tel" name="telefone" autoComplete="tel" inputMode="tel" placeholder="(00) 00000-0000" value={phone} onChange={(event) => setPhone(event.target.value)} required />
              </label>
            </div>
          </div>
          <StatusMessage>{submitError}</StatusMessage>
          <button className="button button-dark booking-submit" type="submit" disabled={submitting || !serviceId || !date || !selectedTime}>
            {submitting ? 'Confirmando...' : 'Confirmar agendamento'} <ArrowRight size={16} />
          </button>
        </form>

        <aside className="booking-aside">
          <span className="aside-flower" aria-hidden="true">✳</span>
          <p className="eyebrow">Um lembrete gentil</p>
          <h2>Esse tempo é <em>seu.</em></h2>
          <p>Os horários exibidos são consultados diretamente na agenda do salão. Sua reserva será confirmada após o envio.</p>
          <div className="aside-rule" />
          {service && <div className="aside-summary"><span>Seu serviço</span><strong>{service.nome}</strong><small>{service.duracao_minutos} minutos · {currency.format(Number(service.preco))}</small></div>}
          {date && selectedTime && <div className="aside-summary"><span>Sua escolha</span><strong>{formatDate(date)}</strong><small>Às {selectedTime}</small></div>}
        </aside>
      </section>
    </div>
  )
}
