import { useState, useEffect } from 'react'
import { AlertTriangle, ListTodo, ShoppingCart, Cpu, TrendingUp, TrendingDown, Clock } from 'lucide-react'
import { getStats, getPannes, getMachines, getNotifications } from '../services/api'

const PRIORITY_MAP = {
  urgent: { label: 'Urgent', class: 'status-urgent' },
  normal: { label: 'Normal', class: 'status-progress' },
  low: { label: 'Faible', class: 'status-done' },
}
const STATUS_MAP = {
  en_attente: { label: 'En attente', class: 'status-pending' },
  en_cours: { label: 'En cours', class: 'status-progress' },
  resolu: { label: 'Résolu', class: 'status-done' },
}

export default function Dashboard({ user }) {
  const [stats, setStats] = useState({ pannesEnCours: 0, tachesEnAttente: 0, commandes: 0, machinesActives: 0 })
  const [pannes, setPannes] = useState([])
  const [machines, setMachines] = useState([])
  const [notifs, setNotifs] = useState([])

  useEffect(() => {
    getStats().then(setStats).catch(() => {})
    getPannes().then(p => setPannes(p.slice(0, 5))).catch(() => {})
    getMachines().then(setMachines).catch(() => {})
    getNotifications(user.id, user.role, user.dept).then(setNotifs).catch(() => {})
  }, [])

  const KPI_DATA = [
    { label: 'Pannes en cours', value: stats.pannesEnCours, icon: AlertTriangle, color: '#ff6b6b', bg: 'rgba(229,57,53,0.12)' },
    { label: 'Tâches en attente', value: stats.tachesEnAttente, icon: ListTodo, color: '#FFB300', bg: 'rgba(255,179,0,0.12)' },
    { label: 'Commandes', value: stats.commandes, icon: ShoppingCart, color: '#42a5f5', bg: 'rgba(30,136,229,0.12)' },
    { label: 'Machines actives', value: stats.machinesActives, icon: Cpu, color: '#66bb6a', bg: 'rgba(67,160,71,0.12)' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Bonjour, {user.name} 👋</h2>
          <p>Voici votre vue d'ensemble — {user.role} ({user.dept})</p>
        </div>
        <span style={{ fontSize: 13, color: 'var(--outline)' }}>
          <Clock size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
      </div>

      <div className="kpi-grid">
        {KPI_DATA.map((kpi, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-accent" style={{ background: kpi.color }}></div>
            <div className="kpi-icon" style={{ background: kpi.bg }}><kpi.icon size={22} color={kpi.color} /></div>
            <div className="kpi-value" style={{ color: kpi.color }}>{kpi.value}</div>
            <div className="kpi-label">{kpi.label}</div>
          </div>
        ))}
      </div>

      <div className="content-with-sidebar">
        <div className="glass-card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Incidents Récents</h3>
          <table className="data-table">
            <thead><tr><th>Machine</th><th>Problème</th><th>Signalé par</th><th>Priorité</th><th>Statut</th></tr></thead>
            <tbody>
              {pannes.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.machine}</td>
                  <td>{p.title}</td>
                  <td style={{ color: 'var(--outline)' }}>{p.reporter}</td>
                  <td><span className={`status-badge ${PRIORITY_MAP[p.priority]?.class}`}><span className="dot"></span>{PRIORITY_MAP[p.priority]?.label}</span></td>
                  <td><span className={`status-badge ${STATUS_MAP[p.status]?.class}`}><span className="dot"></span>{STATUS_MAP[p.status]?.label}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="right-panel">
          <div className="panel-card">
            <h4>État des Machines</h4>
            <div className="machine-status-list">
              {machines.map(m => (
                <div className="machine-item" key={m.id}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{m.id}</div>
                    <div style={{ fontSize: 12, color: 'var(--outline)' }}>{m.type}</div>
                  </div>
                  <div className="flex items-center gap-8">
                    <span style={{ fontSize: 12, color: m.status === 'active' ? '#66bb6a' : m.status === 'panne' ? '#ff6b6b' : '#FFB300' }}>
                      {m.status === 'active' ? 'Actif' : m.status === 'panne' ? 'En panne' : 'Maintenance'}
                    </span>
                    <div className="machine-dot" style={{
                      background: m.status === 'active' ? '#66bb6a' : m.status === 'panne' ? '#ff6b6b' : '#FFB300',
                      boxShadow: `0 0 8px ${m.status === 'active' ? '#66bb6a' : m.status === 'panne' ? '#ff6b6b' : '#FFB300'}`
                    }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-card">
            <h4>Notifications ({notifs.filter(n => !n.read).length})</h4>
            {notifs.length === 0 && <p style={{ fontSize: 13, color: 'var(--outline)' }}>Aucune notification</p>}
            {notifs.slice(0, 5).map(n => (
              <div className="timeline-item" key={n.id}>
                <div className="timeline-dot" style={{
                  background: n.read ? 'var(--outline)' : '#ff6b6b',
                  boxShadow: n.read ? 'none' : '0 0 6px #ff6b6b'
                }}></div>
                <div>
                  <p style={{ opacity: n.read ? 0.6 : 1 }}>{n.message}</p>
                  <span>{new Date(n.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
