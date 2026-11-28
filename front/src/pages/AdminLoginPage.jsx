import { useState } from 'react'
import { ArrowLeft, ArrowRight, Flower2 } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { loginAdmin } from '../api/authApi.js'
import { getApiError } from '../api/client.js'
import Brand from '../components/Brand.jsx'
import StatusMessage from '../components/StatusMessage.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destination = location.state?.from?.pathname || '/admin'

  if (isAuthenticated) {
    return <Navigate to={destination} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const result = await loginAdmin({ email: email.trim(), password })
      login(result.access_token)
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(getApiError(requestError, 'Não foi possível fazer login.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-decor login-decor-one" />
      <div className="login-decor login-decor-two" />
      <div className="login-card">
        <Link className="back-link" to="/"><ArrowLeft size={15} /> Voltar ao site</Link>
        <div className="login-brand"><Brand /></div>
        <span className="login-flower"><Flower2 size={26} strokeWidth={1.4} /></span>
        <p className="eyebrow">Área restrita</p>
        <h1>Bem-vinda<br /><em>de volta.</em></h1>
        <p className="login-intro">Entre para acessar a agenda e as configurações do salão.</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field-label">E-mail
            <input className="text-input" type="email" name="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label className="field-label">Senha
            <input className="text-input" type="password" name="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          <StatusMessage>{error}</StatusMessage>
          <button className="button button-dark login-submit" type="submit" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar no painel'} <ArrowRight size={16} />
          </button>
        </form>
        <p className="login-footnote">Suas credenciais são usadas apenas para autenticar esta sessão.</p>
      </div>
    </main>
  )
}
