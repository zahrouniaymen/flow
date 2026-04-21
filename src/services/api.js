const API = 'http://localhost:3001/api'

async function request(url, options = {}) {
  const res = await fetch(`${API}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Erreur serveur')
  }
  return res.json()
}

// Auth
export const login = (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })

// Users
export const getUsers = () => request('/users')

// Machines
export const getMachines = () => request('/machines')

// Pannes
export const getPannes = () => request('/pannes')
export const createPanne = (data) => request('/pannes', { method: 'POST', body: JSON.stringify(data) })
export const assignPanne = (id, assignee, assigneeId) => request(`/pannes/${id}/assign`, { method: 'PATCH', body: JSON.stringify({ assignee, assigneeId }) })
export const updatePanneStatus = (id, status) => request(`/pannes/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })

// Achats
export const getAchats = () => request('/achats')
export const createAchat = (data) => request('/achats', { method: 'POST', body: JSON.stringify(data) })
export const approveAchat = (id, validateur) => request(`/achats/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ validateur }) })
export const updateAchatStatus = (id, status) => request(`/achats/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })

// Taches
export const getTaches = () => request('/taches')
export const createTache = (data) => request('/taches', { method: 'POST', body: JSON.stringify(data) })
export const updateTache = (id, data) => request(`/taches/${id}`, { method: 'PATCH', body: JSON.stringify(data) })

// Nettoyage
export const getNettoyage = () => request('/nettoyage')
export const updateNettoyage = (id, data) => request(`/nettoyage/${id}`, { method: 'PATCH', body: JSON.stringify(data) })

// Notifications
export const getNotifications = (userId, role, dept) => request(`/notifications?userId=${userId}&role=${role}&dept=${dept}`)
export const markNotifRead = (id) => request(`/notifications/${id}/read`, { method: 'PATCH' })

// Stats
export const getStats = () => request('/stats')

// Google Calendar
export const getGoogleStatus = () => request('/google/status')
export const getGoogleConfig = () => request('/google/config')
export const saveGoogleConfig = (data) => request('/google/config', { method: 'POST', body: JSON.stringify(data) })
export const getGoogleAuthUrl = () => request('/google/auth')
export const getGoogleEvents = (dept) => request(`/google/events${dept ? `?dept=${dept}` : ''}`)
