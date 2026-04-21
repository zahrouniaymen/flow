import { useState, useEffect } from 'react'
import { CheckCircle2, Circle, Clock, SprayCan } from 'lucide-react'
import { getNettoyage, updateNettoyage } from '../services/api'

const STATUS_MAP = {
  todo: { label: 'À faire', class: 'status-pending' },
  in_progress: { label: 'En cours', class: 'status-progress' },
  done: { label: 'Terminé', class: 'status-done' },
}

export default function Nettoyage() {
  const [zones, setZones] = useState([])

  const load = () => { getNettoyage().then(setZones).catch(() => {}) }
  useEffect(() => { load() }, [])

  const toggleStatus = async (z) => {
    const next = z.status === 'todo' ? 'in_progress' : z.status === 'in_progress' ? 'done' : 'todo'
    await updateNettoyage(z.id, { status: next })
    load()
  }

  const done = zones.filter(z => z.status === 'done').length
  const progress = zones.length ? Math.round((done / zones.length) * 100) : 0

  return (
    <div>
      <div className="page-header"><div><h2>Module Nettoyage</h2><p>Planning et suivi — Ammar</p></div></div>

      <div className="glass-card" style={{ marginBottom: 24 }}>
        <div className="flex items-center gap-16">
          <div style={{ flex: 1 }}>
            <div className="flex items-center gap-8" style={{ marginBottom: 12 }}>
              <SprayCan size={20} style={{ color: 'var(--tertiary)' }} />
              <span style={{ fontSize: 16, fontWeight: 700 }}>Progression du jour</span>
            </div>
            <div style={{ background: 'var(--surface-low)', height: 10, borderRadius: 5, overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, var(--tertiary-container), var(--tertiary))', borderRadius: 5, transition: 'width 0.5s ease' }}></div>
            </div>
            <div style={{ fontSize: 13, color: 'var(--outline)', marginTop: 8 }}>{done}/{zones.length} zones — {progress}%</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {zones.map(z => (
          <div key={z.id} className="glass-card" onClick={() => toggleStatus(z)}
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px' }}>
            {z.status === 'done' ? <CheckCircle2 size={22} style={{ color: '#66bb6a', flexShrink: 0 }} />
              : z.status === 'in_progress' ? <Clock size={22} style={{ color: '#42a5f5', flexShrink: 0 }} />
              : <Circle size={22} style={{ color: 'var(--outline)', flexShrink: 0 }} />}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 600, textDecoration: z.status === 'done' ? 'line-through' : 'none', opacity: z.status === 'done' ? 0.6 : 1 }}>{z.zone}</div>
              <div style={{ fontSize: 12, color: 'var(--outline)' }}>{z.time}</div>
            </div>
            <span className={`status-badge ${STATUS_MAP[z.status]?.class}`}><span className="dot"></span>{STATUS_MAP[z.status]?.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
