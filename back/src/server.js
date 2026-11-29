
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'

import servicosRoutes from './routes/servicosRoutes.js'
import clientesRoutes from './routes/clientesRoutes.js'
import agendamentosRoutes from './routes/agendamentosRoutes.js'
import authRoutes from './routes/authRoutes.js'
import disponibilidadeRoutes from './routes/disponibilidadeRoutes.js'
import horariosBloqueadosRoutes from './routes/horariosBloqueadosRoutes.js'
import horariosDisponiveisRoutes from './routes/horariosDisponiveisRoutes.js'
import horariosAtendimentoRoutes from './routes/horariosAtendimentoRoutes.js'

const app = express()

const PORT = Number(process.env.PORT) || 3000

// Configuração para funcionar atrás do proxy do Render
app.set('trust proxy', 1)

// Endereços autorizados a acessar a API
const origensPermitidas = (
  process.env.FRONTEND_URL || 'http://localhost:5173'
)
  .split(',')
  .map(origem => origem.trim().replace(/\/$/, ''))
  .filter(Boolean)

// Desativar identificação do Express
app.disable('x-powered-by')

// Cabeçalhos de segurança
app.use(helmet())

// Configuração CORS
app.use(cors({
  origin: (origin, callback) => {
    const origemNormalizada = origin?.replace(/\/$/, '')

    if (!origin || origensPermitidas.includes(origemNormalizada)) {
      return callback(null, true)
    }

    return callback(new Error('ORIGEM_NAO_PERMITIDA'))
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

// Limite de tamanho do JSON
app.use(express.json({ limit: '10kb' }))

// Limite de tentativas de login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    mensagem: 'Muitas tentativas de login. Tente novamente mais tarde.'
  }
})

// Limite de cadastros
const cadastroLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    mensagem: 'Muitas tentativas. Tente novamente mais tarde.'
  }
})

// Limite de consultas de horários
const consultaLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    mensagem: 'Muitas consultas. Tente novamente mais tarde.'
  }
})

// Aplicar limites nas rotas públicas
app.post('/auth/login', loginLimiter)
app.post('/clientes', cadastroLimiter)
app.post('/agendamentos', cadastroLimiter)
app.get('/horarios-disponiveis', consultaLimiter)

// Rota inicial para verificar se o backend está funcionando
app.get('/', (req, res) => {
  return res.status(200).json({
    mensagem: 'Backend Pabst Nails funcionando!'
  })
})

// Conectar rotas
app.use('/servicos', servicosRoutes)
app.use('/clientes', clientesRoutes)
app.use('/agendamentos', agendamentosRoutes)
app.use('/auth', authRoutes)
app.use('/disponibilidade', disponibilidadeRoutes)
app.use('/horarios-bloqueados', horariosBloqueadosRoutes)
app.use('/horarios-disponiveis', horariosDisponiveisRoutes)
app.use('/horarios-atendimento', horariosAtendimentoRoutes)

// Rota não encontrada
app.use((req, res) => {
  return res.status(404).json({
    mensagem: 'Rota não encontrada'
  })
})

// Tratamento global de erros
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  if (error.message === 'ORIGEM_NAO_PERMITIDA') {
    return res.status(403).json({
      mensagem: 'Origem não permitida'
    })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      mensagem: 'JSON inválido'
    })
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      mensagem: 'Requisição muito grande'
    })
  }

  console.error('Erro no servidor:', error)

  return res.status(500).json({
    mensagem: 'Erro interno do servidor'
  })
})

// Iniciar servidor aceitando conexões externas
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`)
})
