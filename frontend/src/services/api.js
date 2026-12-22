import { supabase } from '../lib/supabase'

const API_BASE_URL = import.meta.env.VITE_API_URL || ``

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw new Error(error.message)

  return data
}

export async function logout() {
  const { error } = await supabase.auth.signOut()

  if (error) throw new Error(error.message)
}

export async function apiRequest(endpoint, options = {}) {
  const { data, error } = await supabase.auth.getSession()

  if (error || !data.session) {
    throw new Error('Please log in again.')
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${data.session.access_token}`,
      'Content-Type': 'application/json',
    },
  })

  if (response.status === 401) {
    await logout()
    throw new Error('Session expired. Please log in again.')
  }

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json()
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

export function getKnowledgeBase() {
  return apiRequest('/api/knowledge-base')
}

export function updateKnowledgeBaseEntry(entryId, title, content) {
  return apiRequest(`/api/knowledge-base/${entryId}`, {
    method: 'PUT',
    body: JSON.stringify({ title, content }),
  })
}

export function triggerInboxPoll() {
  return apiRequest('/api/poll', {
    method: 'POST',
  })
}

export function getAdminSettings() {
  return apiRequest('/api/admin/settings')
}

export function updatePrivacySettings(hideCustomerEmails) {
  return apiRequest('/api/admin/settings/privacy', {
    method: 'PUT',
    body: JSON.stringify({
      hide_customer_emails: hideCustomerEmails,
    }),
  })
}