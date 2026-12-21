const API = (import.meta.env.VITE_API_URL || 'https://vps66042.publiccloud.com.br').replace(/\/$/, '')

export function apiBase() {
  return API
}

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) }
  if (options.body) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`${API}${path}`, { ...options, headers })
  } catch {
    throw new Error('Não foi possível conectar à API. Verifique a rede e tente novamente.')
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { mensagem: text }
    }
  }

  if (!response.ok) {
    const error = new Error(data?.mensagem || `Erro HTTP ${response.status}`)
    error.status = response.status
    error.erros = data?.erros || null
    throw error
  }

  return data
}
