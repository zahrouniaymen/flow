import { google } from 'googleapis'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CONFIG_PATH = path.join(__dirname, 'google-config.json')
const TOKEN_PATH = path.join(__dirname, 'google-token.json')

/**
 * Google Calendar Integration for BNZ Connect
 * 
 * SETUP INSTRUCTIONS:
 * 1. Go to https://console.cloud.google.com
 * 2. Create a new project (or select existing)
 * 3. Enable "Google Calendar API"
 * 4. Create OAuth 2.0 credentials (Desktop App)
 * 5. Download the JSON and save the client_id, client_secret here
 * 6. Use the /api/google/auth endpoint to authorize
 */

// Department calendar IDs (to be configured by admin)
const DEFAULT_CONFIG = {
  client_id: '',
  client_secret: '',
  redirect_uri: 'http://localhost:3001/api/google/callback',
  calendars: {
    maintenance: '', // Google Calendar ID for Maintenance
    logistique: '',  // Google Calendar ID for Logistique
    it: '',          // Google Calendar ID for IT
    nettoyage: '',   // Google Calendar ID for Nettoyage
  },
  enabled: false,
}

// Color mapping for Google Calendar events
const EVENT_COLORS = {
  panne_urgent: '11', // Red (Tomato)
  panne_normal: '6',  // Orange (Tangerine)
  panne_low: '5',     // Yellow (Banana)
  tache: '9',         // Blue (Blueberry)
  achat: '2',         // Green (Sage)
  nettoyage: '10',    // Dark Green (Basil)
  resolu: '8',        // Gray (Graphite)
}

/** Load Google config */
export function loadConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(DEFAULT_CONFIG, null, 2))
    return DEFAULT_CONFIG
  }
  return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'))
}

/** Save Google config */
export function saveConfig(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2))
}

/** Load saved token */
function loadToken() {
  if (!fs.existsSync(TOKEN_PATH)) return null
  return JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf-8'))
}

/** Save token */
function saveToken(token) {
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(token, null, 2))
}

/** Create OAuth2 client */
function createOAuth2Client() {
  const config = loadConfig()
  if (!config.client_id || !config.client_secret) return null
  
  const oauth2Client = new google.auth.OAuth2(
    config.client_id,
    config.client_secret,
    config.redirect_uri
  )

  const token = loadToken()
  if (token) {
    oauth2Client.setCredentials(token)
    // Auto-refresh token
    oauth2Client.on('tokens', (newTokens) => {
      const current = loadToken() || {}
      saveToken({ ...current, ...newTokens })
    })
  }

  return oauth2Client
}

/** Check if Google Calendar is connected */
export function isConnected() {
  const config = loadConfig()
  const token = loadToken()
  return config.enabled && config.client_id && token?.access_token
}

/** Get authorization URL */
export function getAuthUrl() {
  const client = createOAuth2Client()
  if (!client) return null
  
  return client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/calendar'],
    prompt: 'consent'
  })
}

/** Handle OAuth callback */
export async function handleCallback(code) {
  const client = createOAuth2Client()
  if (!client) throw new Error('OAuth client not configured')
  
  const { tokens } = await client.getToken(code)
  saveToken(tokens)
  
  const config = loadConfig()
  config.enabled = true
  saveConfig(config)
  
  return tokens
}

/** Create a Google Calendar event from a panne */
export async function createPanneEvent(panne) {
  if (!isConnected()) return null
  
  const client = createOAuth2Client()
  const calendar = google.calendar({ version: 'v3', auth: client })
  const config = loadConfig()
  const calendarId = config.calendars.maintenance || 'primary'
  
  const colorId = EVENT_COLORS[`panne_${panne.priority}`] || '11'
  
  const event = {
    summary: `🔧 PANNE: ${panne.title} (${panne.machine})`,
    description: [
      `Machine: ${panne.machine}`,
      `Signalé par: ${panne.reporter}`,
      `Priorité: ${panne.priority}`,
      `Description: ${panne.desc}`,
      `---`,
      `BNZ Connect - Gestion des Pannes`
    ].join('\n'),
    start: {
      dateTime: panne.date || new Date().toISOString(),
      timeZone: 'Africa/Tunis',
    },
    end: {
      dateTime: new Date(new Date(panne.date || Date.now()).getTime() + 2 * 3600000).toISOString(),
      timeZone: 'Africa/Tunis',
    },
    colorId,
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'popup', minutes: 10 },
      ],
    },
  }

  try {
    const res = await calendar.events.insert({ calendarId, resource: event })
    return res.data.id
  } catch (err) {
    console.error('Google Calendar insert error:', err.message)
    return null
  }
}

/** Update a Google Calendar event (e.g., when panne status changes) */
export async function updatePanneEvent(eventId, updates) {
  if (!isConnected() || !eventId) return
  
  const client = createOAuth2Client()
  const calendar = google.calendar({ version: 'v3', auth: client })
  const config = loadConfig()
  const calendarId = config.calendars.maintenance || 'primary'

  try {
    const existing = await calendar.events.get({ calendarId, eventId })
    const updated = { ...existing.data, ...updates }
    
    if (updates.status === 'resolu') {
      updated.summary = `✅ ${existing.data.summary.replace('🔧', '').trim()}`
      updated.colorId = EVENT_COLORS.resolu
    }
    
    await calendar.events.update({ calendarId, eventId, resource: updated })
  } catch (err) {
    console.error('Google Calendar update error:', err.message)
  }
}

/** Delete a Google Calendar event */
export async function deletePanneEvent(eventId) {
  if (!isConnected() || !eventId) return
  
  const client = createOAuth2Client()
  const calendar = google.calendar({ version: 'v3', auth: client })
  const config = loadConfig()
  const calendarId = config.calendars.maintenance || 'primary'

  try {
    await calendar.events.delete({ calendarId, eventId })
  } catch (err) {
    console.error('Google Calendar delete error:', err.message)
  }
}

/** Create a task event */
export async function createTaskEvent(task) {
  if (!isConnected()) return null
  
  const client = createOAuth2Client()
  const calendar = google.calendar({ version: 'v3', auth: client })
  const config = loadConfig()
  
  const deptKey = task.dept?.toLowerCase() || 'maintenance'
  const calendarId = config.calendars[deptKey] || 'primary'
  
  const event = {
    summary: `📋 ${task.title}`,
    description: `Assigné à: ${task.assignee}\nDépartement: ${task.dept}\nPriorité: ${task.priority}\n---\nBNZ Connect`,
    start: { date: task.due },
    end: { date: task.due },
    colorId: EVENT_COLORS.tache,
  }

  try {
    const res = await calendar.events.insert({ calendarId, resource: event })
    return res.data.id
  } catch (err) {
    console.error('Google Calendar task error:', err.message)
    return null
  }
}

/** List upcoming events from all department calendars */
export async function listEvents(deptFilter = null) {
  if (!isConnected()) return []
  
  const client = createOAuth2Client()
  const calendar = google.calendar({ version: 'v3', auth: client })
  const config = loadConfig()
  
  const now = new Date()
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  
  const allEvents = []
  const depts = deptFilter ? { [deptFilter]: config.calendars[deptFilter] } : config.calendars
  
  for (const [dept, calId] of Object.entries(depts)) {
    if (!calId) continue
    try {
      const res = await calendar.events.list({
        calendarId: calId,
        timeMin: now.toISOString(),
        timeMax: endOfMonth.toISOString(),
        maxResults: 50,
        singleEvents: true,
        orderBy: 'startTime',
      })
      const events = (res.data.items || []).map(e => ({
        ...e, department: dept,
      }))
      allEvents.push(...events)
    } catch (err) {
      console.error(`Error listing ${dept} calendar:`, err.message)
    }
  }
  
  return allEvents
}
