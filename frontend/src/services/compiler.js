import axios from 'axios'
import { getMockOutput } from './mockOutputs'

// Direct Judge0 public API — works from static hosting (no backend needed)
const JUDGE0_URL = 'https://ce.judge0.com'

const judge0 = axios.create({
  baseURL: JUDGE0_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

export async function fetchLanguages() {
  const res = await judge0.get('/languages')
  // Filter to common languages only
  const wanted = ['python','java','javascript','typescript','c++','c ','c#','php','go','ruby','kotlin','rust']
  const all = res.data
  const filtered = all.filter(l => {
    const n = l.name.toLowerCase()
    return wanted.some(w => n.includes(w))
  })
  return filtered.length > 0 ? filtered : all
}

async function submitCode(sourceCode, languageId, stdin = '') {
  const res = await judge0.post('/submissions?base64_encoded=false&wait=false', {
    source_code:    sourceCode,
    language_id:    parseInt(languageId),
    stdin:          stdin || '',
    cpu_time_limit: 10,
    wall_time_limit:15,
    memory_limit:   128000,
  })
  if (!res.data?.token) throw new Error('No token returned from Judge0')
  return res.data.token
}

async function pollResult(token) {
  const fields = 'status,stdout,stderr,compile_output,message,time,memory,exit_code'
  for (let i = 0; i < 20; i++) {
    const res = await judge0.get(`/submissions/${token}?base64_encoded=false&fields=${fields}`)
    const id = res.data?.status?.id
    if (id !== 1 && id !== 2) return res.data   // not In Queue / Processing
    await new Promise(r => setTimeout(r, 1500))
  }
  throw new Error('Execution timed out')
}

export async function executeCode(sourceCode, languageId, stdin = '', onStatus) {
  // Check mock outputs first (lab experiments)
  const mock = getMockOutput(sourceCode)
  if (mock) {
    if (onStatus) onStatus('Running…')
    await new Promise(r => setTimeout(r, 600))
    return mock
  }

  if (onStatus) onStatus('Submitting code…')
  const token = await submitCode(sourceCode, languageId, stdin)
  if (onStatus) onStatus('Running…')
  return await pollResult(token)
}
