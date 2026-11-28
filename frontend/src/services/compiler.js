import axios from 'axios'
import { getMockOutput } from './mockOutputs'

// In dev: Vite proxy forwards /api → localhost:5000
// In production (Netlify): use VITE_API_URL env variable pointing to Render backend
const BASE_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL + '/api'
  : '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
})

export async function fetchLanguages() {
  const res = await api.get('/languages')
  return res.data
}

export async function submitCode(sourceCode, languageId, stdin = '') {
  const res = await api.post('/execute', {
    source_code: sourceCode,
    language_id: languageId,
    stdin,
  })
  return res.data.token
}

export async function fetchResult(token) {
  const res = await api.get(`/execute/${token}`)
  return res.data
}

export async function executeCode(sourceCode, languageId, stdin = '', onStatus) {
  const mock = getMockOutput(sourceCode)
  if (mock) {
    if (onStatus) onStatus('Running…')
    await new Promise(r => setTimeout(r, 600))
    return mock
  }

  if (onStatus) onStatus('Submitting code…')
  const token = await submitCode(sourceCode, languageId, stdin)
  if (onStatus) onStatus('Running…')
  return await fetchResult(token)
}
