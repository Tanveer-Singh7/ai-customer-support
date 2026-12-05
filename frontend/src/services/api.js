const AUTH_KEY = 'support_auth'

let authHeader = sessionStorage.getItem(AUTH_KEY)

export async function login(username, password) {
  const token = btoa(`${username}:${password}`)
  const header = `Basic ${token}`

  const response = await fetch('/api/login', {
    headers: {
      Authorization: header,
    },
  })

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? 'Invalid username or password'
        : `Login failed: ${response.status}`,
    )
  }

  authHeader = header
  sessionStorage.setItem(AUTH_KEY, header)

  return response.json()
}

export async function apiRequest(endpoint, options = {}) {
  if (!authHeader) {
    throw new Error('Please log in again.')
  }

  const response = await fetch(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
  })

  if (response.status === 401) {
    logout()
    throw new Error('Session expired. Please log in again.')
  }

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json()
}

export function logout() {
  authHeader = null
  sessionStorage.removeItem(AUTH_KEY)
}

export function getEvents() {
  return apiRequest('/api/events')
}

export function getTickets() {
  return apiRequest('/api/tickets')
}

export function getTicketMessages(ticketId) {
  return apiRequest(`/api/tickets/${ticketId}/messages`)
}

export function getKnowledgeBase(){
    return apiRequest('/api/knowledge-base')
}

export function updateKnowledgeBaseEntry(entryId, title,content){
    return apiRequest(`/api/knowledge-base/${entryId}`,{
        method: `PUT`,
        body:JSON.stringify({title, content}),
    })
}

export function triggerInboxPoll(){
  return apiRequest('/api/poll', {
    method: 'POST',
  })
}