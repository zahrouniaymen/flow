import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const DEPT_COLORS = {
  Maintenance: { bg: 'rgba(229,57,53,0.2)', text: '#ff6b6b' },
  Logistique: { bg: 'rgba(255,179,0,0.2)', text: '#FFB300' },
  IT: { bg: 'rgba(30,136,229,0.2)', text: '#42a5f5' },
  Nettoyage: { bg: 'rgba(67,160,71,0.2)', text: '#66bb6a' },
}

const EVENTS = [
  { date: 21, title: 'Panne T15 - Axe Y', dept: 'Maintenance' },
  { date: 21, title: 'Backup serveur', dept: 'IT' },
  { date: 22, title: 'Calibration T22', dept: 'Maintenance' },
  { date: 22, title: 'Réception huile', dept: 'Logistique' },
  { date: 23, title: 'Inventaire stock', dept: 'Logistique' },
  { date: 24, title: 'Nettoyage général', dept: 'Nettoyage' },
  { date: 24, title: 'Mise à jour réseau', dept: 'IT' },
  { date: 25, title: 'Rapport mensuel', dept: 'Maintenance' },
  { date: 28, title: 'Formation sécurité', dept: 'Maintenance' },
]

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export default function Calendrier() {
  const [deptFilter, setDeptFilter] = useState({ Maintenance: true, Logistique: true, IT: true, Nettoyage: true })
  const [month] = useState(3) // April (0-indexed)
  const year = 2026

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const offset = firstDay === 0 ? 6 : firstDay - 1
  const today = 21

  const toggleDept = (d) => setDeptFilter({ ...deptFilter, [d]: !deptFilter[d] })

  const filteredEvents = EVENTS.filter(e => deptFilter[e.dept])

  const cells = []
  for (let i = 0; i < offset; i++) cells.push({ day: null })
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d })

  return (
    <div>
      <div className="page-header">
        <div><h2>Calendrier</h2><p>Avril 2026 — Vue synchronisée Google Calendar</p></div>
        <div className="flex items-center gap-12">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px', background: 'rgba(67,160,71,0.12)', borderRadius: 8, fontSize: 13, color: '#66bb6a' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#66bb6a', boxShadow: '0 0 8px #66bb6a' }}></span>
            Synchronisé
          </div>
        </div>
      </div>

      <div className="content-with-sidebar">
        <div>
          {/* Calendar Navigation */}
          <div className="flex items-center gap-16" style={{ marginBottom: 20 }}>
            <button className="icon-btn"><ChevronLeft size={18} /></button>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Avril 2026</h3>
            <button className="icon-btn"><ChevronRight size={18} /></button>
            <div style={{ marginLeft: 'auto' }} className="flex gap-8">
              {['Mois', 'Semaine', 'Jour'].map(v => (
                <button key={v} className={`btn btn-sm ${v === 'Mois' ? 'btn-primary' : 'btn-secondary'}`}>{v}</button>
              ))}
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="calendar-grid">
            {DAYS.map(d => <div className="calendar-day-header" key={d}>{d}</div>)}
            {cells.map((cell, i) => (
              <div key={i} className={`calendar-day ${cell.day === today ? 'today' : ''} ${!cell.day ? 'other-month' : ''}`}>
                {cell.day && (
                  <>
                    <div className="day-number">{cell.day}</div>
                    {filteredEvents.filter(e => e.date === cell.day).map((ev, j) => (
                      <div key={j} className="calendar-event" style={{
                        background: DEPT_COLORS[ev.dept]?.bg,
                        color: DEPT_COLORS[ev.dept]?.text,
                      }}>
                        {ev.title}
                      </div>
                    ))}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="right-panel">
          <div className="panel-card">
            <h4>Départements</h4>
            {Object.keys(DEPT_COLORS).map(dept => (
              <label key={dept} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 0', cursor: 'pointer', fontSize: 14,
                borderBottom: '1px solid rgba(91,64,61,0.08)'
              }}>
                <input type="checkbox" checked={deptFilter[dept]} onChange={() => toggleDept(dept)}
                  style={{ accentColor: DEPT_COLORS[dept].text }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: DEPT_COLORS[dept].text }}></span>
                {dept}
              </label>
            ))}
          </div>

          <div className="panel-card">
            <h4>Événements aujourd'hui</h4>
            {filteredEvents.filter(e => e.date === today).map((ev, i) => (
              <div key={i} style={{
                padding: 12, marginBottom: 8,
                background: DEPT_COLORS[ev.dept]?.bg,
                borderRadius: 8, fontSize: 13,
              }}>
                <div style={{ fontWeight: 600, color: DEPT_COLORS[ev.dept]?.text }}>{ev.title}</div>
                <div style={{ fontSize: 11, color: 'var(--outline)', marginTop: 4 }}>{ev.dept}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
