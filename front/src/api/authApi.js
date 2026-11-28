import { api } from './client.js'

export const loginAdmin = (payload) =>
  api.post('/auth/login', payload).then(({ data }) => data)
