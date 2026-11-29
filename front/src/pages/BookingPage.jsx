
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, Flower2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'

import {
  createAppointment,
  createClient,
  getAvailableTimes,
  getServices
} from '../api/publicApi.js'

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

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  )

  return `${values.year}-${values.month}-${values.day}`
}

function formatDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeZone: 'UTC'
  }).format(new Date(`${date}T12:00:00Z`))
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
})

export default function BookingPage() {
  const [searchParams] = useSearchParams()

  const initialServices = [
    ...new Set([
      ...searchParams.getAll('servico_ids'),
      ...(searchParams.get('servico_id')
        ? [searchParams.get('servico_id')]
        : [])
    ])
  ]

  const [services, setServices] = useState([])
  const [serviceIds, setServiceIds] = useState(initialServices)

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

  // Serviços selecionados
  const selectedServices = serviceIds
    .map(id => services.find(item => item.id === id))
    .filter(Boolean)

  // Somar preços em centavos para evitar erros de arredondamento
  const totalPriceCents = selectedServices.reduce(
    (total, item) => total + Math.round(Number(item.preco) * 100),
    0
  )

  const totalPrice = totalPriceCents / 100

  // Somar duração de todos os serviços
  const totalDuration = selectedServices.reduce(
    (total, item) => total + Number(item.duracao_minutos),
    0
  )

  useEffect(() => {
    let active = true

    getServices()
      .then(result => {
        if (active) setServices(result)
      })
      .catch(error => {
        if (active) {
          setServicesError(
            getApiError(error, 'Não foi possível carregar os serviços.')
          )
        }
      })
      .finally(() => {
        if (active) setLoadingServices(false)
      })

    return () => {
      active = false
    }
  }, [])

  // Consultar horários considerando todos os serviços
  useEffect(() => {
    let active = true

    if (!date || serviceIds.length === 0) {
      return undefined
    }

    getAvailableTimes(date, serviceIds)
      .then(result => {
        if (active) {
          setTimes(result.horarios_disponiveis || [])
        }
      })
      .catch(error => {
        if (active) {
          setTimesError(
            getApiError(error, 'Não foi possível consultar os horários.')
          )
        }
      })
      .finally(() => {
        if (active) setLoadingTimes(false)
      })

    return () => {
      active = false
    }
  }, [date, serviceIds])

  // Marcar ou desmarcar serviço
  function toggleService(id) {
    const nextServiceIds = serviceIds.includes(id)
      ? serviceIds.filter(item => item !== id)
      : [...serviceIds, id]

    setServiceIds(nextServiceIds)
    setSelectedTime('')
    setTimes([])
    setTimesError('')
    setLoadingTimes(Boolean(date && nextServiceIds.length > 0))
    setSubmitError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')

    if (serviceIds.length === 0) {
      setSubmitError('Selecione pelo menos um serviço.')
      return
    }

    if (selectedServices.length !== serviceIds.length) {
      setSubmitError('Não foi possível carregar todos os serviços selecionados.')
      return
    }

    if (!date || !selectedTime) {
      setSubmitError('Selecione uma data e um horário.')
      return
    }

    setSubmitting(true)

    try {
      let savedClientId = clientId

      if (!savedClientId) {
        const clientResult = await createClient({
          nome: name.trim(),
          telefone: phone.trim()
        })

        savedClientId = clientResult.cliente.id
        setClientId(savedClientId)
      }

      const result = await createAppointment({
        cliente_id: savedClientId,
        servico_ids: serviceIds,
        data: date,
        horario: selectedTime
      })

      setConfirmation(result.agendamento)

    } catch (error) {
      const message = getApiError(error)

      if (message === 'Esse telefone já está cadastrado') {
        setSubmitError(
          'Este telefone já está cadastrado. Entre em contato com o salão para concluir seu agendamento.'
        )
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
          <span className="confirmation-icon">
            <Check size={30} />
          </span>

          <p className="eyebrow">Seu momento está reservado</p>

          <h1>
            Agendamento<br />
            <em>realizado.</em>
          </h1>

          <p className="confirmation-copy">
            Obrigada, {name}. Aqui estão os detalhes da sua reserva:
          </p>

          <div className="confirmation-details">
            <div>
              <span>Serviços</span>
              <strong>
                {selectedServices.map(item => item.nome).join(' + ')}
              </strong>
            </div>

            <div>
              <span>Valor total</span>
              <strong>{currency.format(totalPrice)}</strong>
            </div>

            <div>
              <span>Duração total</span>
              <strong>{totalDuration} minutos</strong>
            </div>

            <div>
              <span>Data</span>
              <strong>{formatDate(date)}</strong>
            </div>

            <div>
              <span>Horário</span>
              <strong>
                {String(confirmation.horario || selectedTime).slice(0, 5)}
              </strong>
            </div>
          </div>

          <Link className="button button-dark" to="/">
            Voltar ao início <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    )
  }

  return (
    <div className="booking-page">

      <section className="page-hero booking-hero">
        <div className="container">
          <Link className="back-link" to="/servicos">
            <ArrowLeft size={15} /> Serviços
          </Link>

          <p className="eyebrow">
            <Flower2 size={14} /> Reserve um tempo para você
          </p>

          <h1>
            Agende seu<br />
            <em>momento.</em>
          </h1>

          <p className="page-lead">
            Escolha seus serviços, encontre o melhor horário e deixe o resto com a gente.
          </p>
        </div>
      </section>

      <section className="container booking-layout">

        <form className="booking-form" onSubmit={handleSubmit}>

          {/* SELEÇÃO DE SERVIÇOS */}

          <div className="form-section">
            <div className="form-section-title">
              <span>01</span>
              <div>
                <h2>Escolha seus serviços</h2>
                <p>Você pode selecionar mais de um procedimento.</p>
              </div>
            </div>

            {loadingServices && (
              <LoadingState label="Carregando serviços..." />
            )}

            {servicesError && (
              <StatusMessage>{servicesError}</StatusMessage>
            )}

            {!loadingServices && !servicesError && services.length === 0 && (
              <p className="empty-note">
                Nenhum serviço disponível agora.
              </p>
            )}

            {!loadingServices && services.length > 0 && (
              <div className="booking-service-options">
                {services.map(item => {
                  const selected = serviceIds.includes(item.id)

                  return (
                    <label
                      className={`booking-service-option${selected ? ' selected' : ''}`}
                      key={item.id}
                    >
                      <input
                        type="checkbox"
                        name="services"
                        value={item.id}
                        checked={selected}
                        onChange={() => toggleService(item.id)}
                      />

                      <span className="booking-service-check">
                        {selected && <Check size={13} />}
                      </span>

                      <span className="booking-service-copy">
                        <strong>{item.nome}</strong>
                        <small>{item.duracao_minutos} min</small>
                      </span>

                      <strong className="booking-service-price">
                        {currency.format(Number(item.preco))}
                      </strong>
                    </label>
                  )
                })}
              </div>
            )}

            {selectedServices.length > 0 && (
              <div className="booking-selection-summary">
                <div>
                  <span>Serviços selecionados</span>
                  <strong>{selectedServices.length}</strong>
                </div>

                <div>
                  <span>Duração total</span>
                  <strong>{totalDuration} minutos</strong>
                </div>

                <div>
                  <span>Valor total</span>
                  <strong>{currency.format(totalPrice)}</strong>
                </div>
              </div>
            )}

            {!loadingServices && serviceIds.length === 0 && (
              <p className="empty-note">
                Selecione pelo menos um serviço para continuar.
              </p>
            )}
          </div>

          {/* DATA E HORÁRIO */}

          <div className="form-section">
            <div className="form-section-title">
              <span>02</span>
              <div>
                <h2>Escolha a data e o horário</h2>
                <p>
                  Os horários são definidos pelo salão e atualizados conforme os agendamentos.
                </p>
              </div>
            </div>

            <label className="field-label" htmlFor="booking-date">
              Data
            </label>

            <div className="date-field">
              <CalendarDays size={18} />

              <input
                id="booking-date"
                type="date"
                min={getTodayInSalonTimeZone()}
                value={date}
                onChange={event => {
                  const nextDate = event.target.value
                  setDate(nextDate)
                  setSelectedTime('')
                  setTimes([])
                  setTimesError('')
                  setLoadingTimes(Boolean(nextDate && serviceIds.length > 0))
                }}
                required
              />
            </div>

            {!date && (
              <p className="empty-note">
                Escolha seus serviços e uma data para consultar os horários.
              </p>
            )}

            {date && serviceIds.length === 0 && (
              <p className="empty-note">
                Selecione pelo menos um serviço para consultar os horários.
              </p>
            )}

            {loadingTimes && (
              <LoadingState label="Consultando horários..." />
            )}

            {timesError && (
              <StatusMessage>{timesError}</StatusMessage>
            )}

            {date &&
              serviceIds.length > 0 &&
              !loadingTimes &&
              !timesError &&
              times.length === 0 && (
                <p className="empty-note slots-empty">
                  Não há horários disponíveis para essa combinação de serviços.
                  Tente outra data ou selecione outros procedimentos.
                </p>
              )}

            {times.length > 0 && !loadingTimes && !timesError && (
              <div className="time-grid" aria-label="Horários disponíveis">
                {times.map(time => (
                  <button
                    className={`time-option${selectedTime === time ? ' selected' : ''}`}
                    key={time}
                    type="button"
                    aria-pressed={selectedTime === time}
                    onClick={() => setSelectedTime(time)}
                  >
                    <Clock3 size={14} /> {time}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* DADOS DA CLIENTE */}

          <div className="form-section">
            <div className="form-section-title">
              <span>03</span>
              <div>
                <h2>Seus dados</h2>
                <p>Precisamos deles para confirmar sua reserva.</p>
              </div>
            </div>

            <div className="fields-row">
              <label className="field-label">
                Nome completo

                <input
                  className="text-input"
                  type="text"
                  name="nome"
                  autoComplete="name"
                  minLength="2"
                  maxLength="100"
                  value={name}
                  onChange={event => setName(event.target.value)}
                  required
                />
              </label>

              <label className="field-label">
                Telefone

                <input
                  className="text-input"
                  type="tel"
                  name="telefone"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="(00) 00000-0000"
                  value={phone}
                  onChange={event => setPhone(event.target.value)}
                  required
                />
              </label>
            </div>
          </div>

          <StatusMessage>{submitError}</StatusMessage>

          <button
            className="button button-dark booking-submit"
            type="submit"
            disabled={
              submitting ||
              serviceIds.length === 0 ||
              selectedServices.length !== serviceIds.length ||
              !date ||
              !selectedTime
            }
          >
            {submitting ? 'Confirmando...' : 'Confirmar agendamento'}
            <ArrowRight size={16} />
          </button>

        </form>

        {/* RESUMO DA RESERVA */}

        <aside className="booking-aside">
          <span className="aside-flower" aria-hidden="true">✳</span>

          <p className="eyebrow">Um lembrete gentil</p>

          <h2>
            Esse tempo é <em>seu.</em>
          </h2>

          <p>
            Escolha todos os procedimentos que deseja realizar.
            O horário será calculado considerando a duração total.
          </p>

          <div className="aside-rule" />

          {selectedServices.length > 0 && (
            <div className="aside-summary">
              <span>Seus serviços</span>

              {selectedServices.map(item => (
                <div key={item.id} className="booking-aside-service">
                  <strong>{item.nome}</strong>
                  <small>
                    {item.duracao_minutos} minutos ·{' '}
                    {currency.format(Number(item.preco))}
                  </small>
                </div>
              ))}

              <div className="booking-aside-total">
                <span>Duração total</span>
                <strong>{totalDuration} minutos</strong>

                <span>Valor total</span>
                <strong>{currency.format(totalPrice)}</strong>
              </div>
            </div>
          )}

          {date && selectedTime && (
            <div className="aside-summary">
              <span>Sua escolha</span>
              <strong>{formatDate(date)}</strong>
              <small>Às {selectedTime}</small>
            </div>
          )}
        </aside>

      </section>
    </div>
  )
}
