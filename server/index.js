import express from 'express'
import cors from 'cors'
import http from 'http'
import { WebSocketServer } from 'ws'
import { readDb, writeDb, getNextId } from './db.js'
import {
  loadConfig, saveConfig, isConnected, getAuthUrl,
  handleCallback, createPanneEvent, updatePanneEvent,
  createTaskEvent, listEvents
} from './google-calendar.js'

const app = express()
app.use(cors())
app.use(express.json())

// ============ HTTP + WEBSOCKET SERVER ============
const server = http.createServer(app)
const wss = new WebSocketServer({ server })

// Track connected clients with their user info
const clients = new Map()

wss.on('connection', (ws) => {
  let clientUser = null

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data)
      if (msg.type === 'auth') {
        clientUser = msg.user
        clients.set(ws, clientUser)
        ws.send(JSON.stringify({ type: 'connected', message: 'Connecté au système de notifications' }))
        console.log(`📡 ${clientUser.name} connecté aux notifications`)
      }
    } catch (e) {}
  })

  ws.on('close', () => {
    if (clientUser) console.log(`📡 ${clientUser.name} déconnecté`)
    clients.delete(ws)
  })
})

/** Broadcast a notification to relevant clients */
function broadcast(notification) {
  const db = readDb()
  db.notifications.push(notification)
  writeDb(db)

  for (const [ws, user] of clients) {
    if (ws.readyState !== 1) continue // WebSocket.OPEN = 1

    // Filter: send only to relevant users
    const shouldSend =
      (notification.forUser && notification.forUser === user.id) ||
      (notification.forRole && notification.forRole === user.role) ||
      (notification.forDept && notification.forDept === user.dept) ||
      (!notification.forUser && !notification.forRole && !notification.forDept)

    if (shouldSend) {
      ws.send(JSON.stringify({ type: 'notification', data: notification }))
    }
  }
}

// ============ AUTH ============
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body
  const db = readDb()
  const user = db.users.find(u => u.email === email && u.password === password)
  if (!user) return res.status(401).json({ error: 'Identifiants invalides' })
  const { password: _, ...safeUser } = user
  res.json(safeUser)
})

app.get('/api/users', (req, res) => {
  const db = readDb()
  res.json(db.users.map(({ password, ...u }) => u))
})

// ============ MACHINES ============
app.get('/api/machines', (req, res) => {
  res.json(readDb().machines)
})

app.patch('/api/machines/:id', (req, res) => {
  const db = readDb()
  const idx = db.machines.findIndex(m => m.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Machine non trouvée' })
  db.machines[idx] = { ...db.machines[idx], ...req.body }
  writeDb(db)
  res.json(db.machines[idx])
})

// ============ PANNES ============
app.get('/api/pannes', (req, res) => {
  res.json(readDb().pannes)
})

app.post('/api/pannes', async (req, res) => {
  const db = readDb()
  const id = getNextId()
  const panne = {
    id, ...req.body,
    status: 'en_attente',
    date: new Date().toISOString(),
    assignee: null, assigneeId: null,
  }
  if (panne.priority === 'urgent') {
    const mIdx = db.machines.findIndex(m => m.id === panne.machine)
    if (mIdx !== -1) db.machines[mIdx].status = 'panne'
  }

  // WebSocket broadcast
  broadcast({
    id: Date.now(), type: 'panne', panneId: id,
    message: `🔧 Nouvelle panne: ${panne.title} sur ${panne.machine}`,
    detail: `Signalé par ${panne.reporter} — Priorité: ${panne.priority}`,
    priority: panne.priority,
    forDept: 'Maintenance', read: false, date: new Date().toISOString()
  })

  // Google Calendar sync
  try {
    const eventId = await createPanneEvent(panne)
    if (eventId) panne.googleEventId = eventId
  } catch (e) { console.log('Calendar sync skipped:', e.message) }

  db.pannes.unshift(panne)
  writeDb(db)
  res.status(201).json(panne)
})

app.patch('/api/pannes/:id/assign', (req, res) => {
  const db = readDb()
  const panne = db.pannes.find(p => p.id === Number(req.params.id))
  if (!panne) return res.status(404).json({ error: 'Panne non trouvée' })
  panne.assignee = req.body.assignee
  panne.assigneeId = req.body.assigneeId
  panne.status = 'en_cours'

  broadcast({
    id: Date.now(), type: 'assignment',
    message: `👤 Panne "${panne.title}" assignée à ${panne.assignee}`,
    detail: `Machine ${panne.machine} — Intervention en cours`,
    forUser: panne.assigneeId, read: false, date: new Date().toISOString()
  })

  writeDb(db)
  res.json(panne)
})

app.patch('/api/pannes/:id/status', async (req, res) => {
  const db = readDb()
  const panne = db.pannes.find(p => p.id === Number(req.params.id))
  if (!panne) return res.status(404).json({ error: 'Panne non trouvée' })
  panne.status = req.body.status
  if (req.body.status === 'resolu') {
    panne.resolvedDate = new Date().toISOString()
    const mIdx = db.machines.findIndex(m => m.id === panne.machine)
    if (mIdx !== -1) db.machines[mIdx].status = 'active'
    try { await updatePanneEvent(panne.googleEventId, { status: 'resolu' }) } catch (e) {}

    broadcast({
      id: Date.now(), type: 'resolved',
      message: `✅ Panne "${panne.title}" résolue`,
      detail: `Machine ${panne.machine} remise en service`,
      forDept: 'Maintenance', read: false, date: new Date().toISOString()
    })
  }
  writeDb(db)
  res.json(panne)
})

// ============ ACHATS ============
app.get('/api/achats', (req, res) => {
  res.json(readDb().achats)
})

app.post('/api/achats', (req, res) => {
  const db = readDb()
  const id = getNextId()
  const count = db.achats.length + 1
  const achat = {
    id, ...req.body,
    ref: `ACH-2026-${String(count).padStart(3, '0')}`,
    status: 'en_attente', date: new Date().toISOString().split('T')[0],
    validateur: null,
  }

  broadcast({
    id: Date.now(), type: 'achat',
    message: `🛒 Nouvelle demande d'achat: ${achat.item}`,
    detail: `${achat.montant} TND — Demandé par ${achat.demandeur}`,
    forRole: 'Responsable', read: false, date: new Date().toISOString()
  })

  db.achats.unshift(achat)
  writeDb(db)
  res.status(201).json(achat)
})

app.patch('/api/achats/:id/approve', (req, res) => {
  const db = readDb()
  const achat = db.achats.find(a => a.id === Number(req.params.id))
  if (!achat) return res.status(404).json({ error: 'Achat non trouvé' })
  achat.status = 'approuve'
  achat.validateur = req.body.validateur

  broadcast({
    id: Date.now(), type: 'achat_approved',
    message: `✅ Achat "${achat.item}" approuvé`,
    detail: `Validé par ${achat.validateur}`,
    forUser: achat.demandeurId, read: false, date: new Date().toISOString()
  })

  writeDb(db)
  res.json(achat)
})

app.patch('/api/achats/:id/status', (req, res) => {
  const db = readDb()
  const achat = db.achats.find(a => a.id === Number(req.params.id))
  if (!achat) return res.status(404).json({ error: 'Achat non trouvé' })
  achat.status = req.body.status
  writeDb(db)
  res.json(achat)
})

// ============ TACHES ============
app.get('/api/taches', (req, res) => {
  res.json(readDb().taches)
})

app.post('/api/taches', async (req, res) => {
  const db = readDb()
  const tache = { id: getNextId(), ...req.body, status: 'todo' }
  try {
    const eventId = await createTaskEvent(tache)
    if (eventId) tache.googleEventId = eventId
  } catch (e) { console.log('Calendar sync skipped:', e.message) }

  broadcast({
    id: Date.now(), type: 'tache',
    message: `📋 Nouvelle tâche: ${tache.title}`,
    detail: `Assignée à ${tache.assignee} — Échéance: ${tache.due || 'Non définie'}`,
    forUser: tache.assigneeId, read: false, date: new Date().toISOString()
  })

  db.taches.push(tache)
  writeDb(db)
  res.status(201).json(tache)
})

app.patch('/api/taches/:id', (req, res) => {
  const db = readDb()
  const idx = db.taches.findIndex(t => t.id === Number(req.params.id))
  if (idx === -1) return res.status(404).json({ error: 'Tâche non trouvée' })
  db.taches[idx] = { ...db.taches[idx], ...req.body }
  writeDb(db)
  res.json(db.taches[idx])
})

// ============ NETTOYAGE ============
app.get('/api/nettoyage', (req, res) => {
  res.json(readDb().nettoyage)
})

app.patch('/api/nettoyage/:id', (req, res) => {
  const db = readDb()
  const idx = db.nettoyage.findIndex(z => z.id === Number(req.params.id))
  if (idx === -1) return res.status(404).json({ error: 'Zone non trouvée' })
  db.nettoyage[idx] = { ...db.nettoyage[idx], ...req.body }
  writeDb(db)
  res.json(db.nettoyage[idx])
})

// ============ NOTIFICATIONS ============
app.get('/api/notifications', (req, res) => {
  const { userId, role, dept } = req.query
  const db = readDb()
  const notifs = db.notifications.filter(n =>
    (n.forUser && n.forUser === Number(userId)) ||
    (n.forRole && n.forRole === role) ||
    (n.forDept && n.forDept === dept) ||
    (!n.forUser && !n.forRole && !n.forDept)
  )
  res.json(notifs.slice(0, 20))
})

app.patch('/api/notifications/:id/read', (req, res) => {
  const db = readDb()
  const n = db.notifications.find(n => n.id === Number(req.params.id))
  if (n) { n.read = true; writeDb(db) }
  res.json({ ok: true })
})

app.post('/api/notifications/read-all', (req, res) => {
  const db = readDb()
  db.notifications.forEach(n => n.read = true)
  writeDb(db)
  res.json({ ok: true })
})

// ============ STATS ============
app.get('/api/stats', (req, res) => {
  const db = readDb()
  res.json({
    pannesEnCours: db.pannes.filter(p => ['en_attente', 'en_cours'].includes(p.status)).length,
    tachesEnAttente: db.taches.filter(t => t.status === 'todo').length,
    commandes: db.achats.filter(a => a.status !== 'livre').length,
    machinesActives: db.machines.filter(m => m.status === 'active').length,
    totalMachines: db.machines.length,
    totalUsers: db.users.length,
    onlineUsers: clients.size,
  })
})

// ============ GOOGLE CALENDAR ============
app.get('/api/google/status', (req, res) => {
  const config = loadConfig()
  res.json({ connected: isConnected(), configured: !!config.client_id, calendars: config.calendars })
})

app.get('/api/google/config', (req, res) => {
  const config = loadConfig()
  res.json({ client_id: config.client_id, redirect_uri: config.redirect_uri, calendars: config.calendars, enabled: config.enabled })
})

app.post('/api/google/config', (req, res) => {
  const config = loadConfig()
  if (req.body.client_id) config.client_id = req.body.client_id
  if (req.body.client_secret) config.client_secret = req.body.client_secret
  if (req.body.calendars) config.calendars = { ...config.calendars, ...req.body.calendars }
  saveConfig(config)
  res.json({ ok: true, configured: !!config.client_id })
})

app.get('/api/google/auth', (req, res) => {
  const url = getAuthUrl()
  if (!url) return res.status(400).json({ error: 'Google OAuth not configured.' })
  res.json({ url })
})

app.get('/api/google/callback', async (req, res) => {
  try {
    await handleCallback(req.query.code)
    res.send('<html><body style="background:#0D1117;color:#dfe2eb;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh"><div style="text-align:center"><h1 style="color:#66bb6a">✅ Google Calendar Connecté!</h1><p>Vous pouvez fermer cette fenêtre.</p></div></body></html>')
  } catch (err) {
    res.status(500).send(`Erreur: ${err.message}`)
  }
})

app.get('/api/google/events', async (req, res) => {
  try { res.json(await listEvents(req.query.dept)) } catch { res.json([]) }
})

// ============ START ============
const PORT = 3001
server.listen(PORT, () => {
  console.log(`✅ BNZ Connect API running on http://localhost:${PORT}`)
  console.log(`📡 WebSocket server ready on ws://localhost:${PORT}`)
  console.log(`📅 Google Calendar: ${isConnected() ? 'Connected' : 'Not configured'}`)
})
