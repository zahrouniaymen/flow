import { useState, useEffect } from 'react'
import { Plus, X, Filter, UserPlus, CheckCircle, Play, ChevronDown } from 'lucide-react'
import { getPannes, getMachines, getUsers, createPanne, assignPanne, updatePanneStatus } from '../services/api'

const STATUS_MAP = {
  en_attente: { label: 'En attente', class: 'status-pending' },
  en_cours: { label: 'En cours', class: 'status-progress' },
  resolu: { label: 'Résolu', class: 'status-done' },
}
const PRIORITY_MAP = {
  urgent: { label: 'Urgent', class: 'status-urgent' },
  normal: { label: 'Normal', class: 'status-progress' },
  low: { label: 'Faible', class: 'status-done' },
}

export default function Pannes({ user }) {
  const [pannes, setPannes] = useState([])
  const [machines, setMachines] = useState([])
  const [users, setUsers] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [showAssign, setShowAssign] = useState(null)
  const [filterMachine, setFilterMachine] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [form, setForm] = useState({ machine: '', title: '', desc: '', priority: 'normal' })

  const canManage = ['Responsable', 'IT'].includes(user.role)

  const load = () => {
    getPannes().then(setPannes).catch(() => {})
    getMachines().then(setMachines).catch(() => {})
    getUsers().then(setUsers).catch(() => {})
  }
  useEffect(() => { load() }, [])

  const filtered = pannes.filter(p =>
    (filterMachine === 'all' || p.machine === filterMachine) &&
    (filterStatus === 'all' || p.status === filterStatus)
  )

  const handleCreate = async (e) => {
    e.preventDefault()
    await createPanne({ ...form, reporter: user.name, reporterId: user.id, dept: 'Maintenance' })
    setShowModal(false)
    setForm({ machine: '', title: '', desc: '', priority: 'normal' })
    load()
  }

  const handleAssign = async (panneId, u) => {
    await assignPanne(panneId, u.name, u.id)
    setShowAssign(null)
    load()
  }

  const handleStatusChange = async (panneId, newStatus) => {
    await updatePanneStatus(panneId, newStatus)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <div><h2>Gestion des Pannes</h2><p>{filtered.length} incident(s)</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)} id="declare-panne-btn">
          <Plus size={18} /> Déclarer une Panne
        </button>
      </div>

      <div className="filter-bar">
        <Filter size={16} style={{ color: 'var(--outline)' }} />
        <select value={filterMachine} onChange={e => setFilterMachine(e.target.value)} id="filter-machine">
          <option value="all">Toutes les machines</option>
          {machines.map(m => <option key={m.id} value={m.id}>{m.id} - {m.name}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} id="filter-status">
          <option value="all">Tous les statuts</option>
          <option value="en_attente">En attente</option>
          <option value="en_cours">En cours</option>
          <option value="resolu">Résolu</option>
        </select>
      </div>

      <div className="content-with-sidebar">
        <div>
          {filtered.map(p => (
            <div className="glass-card" key={p.id} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div className="flex items-center gap-12" style={{ marginBottom: 8 }}>
                    <span style={{ fontSize: 16, fontWeight: 700 }}>{p.title}</span>
                    <span className={`status-badge ${PRIORITY_MAP[p.priority]?.class}`}>
                      <span className="dot"></span>{PRIORITY_MAP[p.priority]?.label}
                    </span>
                    <span className={`status-badge ${STATUS_MAP[p.status]?.class}`}>
                      <span className="dot"></span>{STATUS_MAP[p.status]?.label}
                    </span>
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--outline)', marginBottom: 12 }}>{p.desc}</p>
                  <div className="flex items-center gap-16" style={{ fontSize: 13 }}>
                    <span><strong>Machine:</strong> {p.machine}</span>
                    <span><strong>Signalé par:</strong> {p.reporter}</span>
                    {p.assignee && <span><strong>Assigné à:</strong> <span style={{ color: 'var(--tertiary)' }}>{p.assignee}</span></span>}
                    <span style={{ color: 'var(--outline)' }}>
                      {new Date(p.date).toLocaleDateString('fr-FR')} à {new Date(p.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {/* Action buttons - only for Responsables/IT */}
                {canManage && p.status !== 'resolu' && (
                  <div className="flex gap-8" style={{ marginLeft: 16, flexShrink: 0 }}>
                    {!p.assignee && (
                      <div style={{ position: 'relative' }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => setShowAssign(showAssign === p.id ? null : p.id)}>
                          <UserPlus size={14} /> Assigner
                        </button>
                        {showAssign === p.id && (
                          <div style={{
                            position: 'absolute', top: '100%', right: 0, marginTop: 4,
                            background: 'var(--surface-low)', border: '1px solid rgba(91,64,61,0.2)',
                            borderRadius: 12, padding: 8, minWidth: 200, zIndex: 50,
                            boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
                          }}>
                            {users.filter(u => ['Responsable', 'IT'].includes(u.role)).map(u => (
                              <div key={u.id} onClick={() => handleAssign(p.id, u)}
                                style={{
                                  padding: '8px 12px', cursor: 'pointer', borderRadius: 8,
                                  fontSize: 13, display: 'flex', alignItems: 'center', gap: 8
                                }}
                                onMouseEnter={e => e.target.style.background = 'var(--surface-high)'}
                                onMouseLeave={e => e.target.style.background = 'transparent'}
                              >
                                <div className="user-avatar" style={{ width: 24, height: 24, fontSize: 10 }}>{u.initials}</div>
                                {u.name} <span style={{ color: 'var(--outline)', fontSize: 11 }}>({u.dept})</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    {p.status === 'en_attente' && p.assignee && (
                      <button className="btn btn-sm" style={{ background: 'rgba(30,136,229,0.15)', color: '#42a5f5', border: 'none' }}
                        onClick={() => handleStatusChange(p.id, 'en_cours')}>
                        <Play size={14} /> Démarrer
                      </button>
                    )}
                    {p.status === 'en_cours' && (
                      <button className="btn btn-sm" style={{ background: 'rgba(67,160,71,0.15)', color: '#66bb6a', border: 'none' }}
                        onClick={() => handleStatusChange(p.id, 'resolu')}>
                        <CheckCircle size={14} /> Clôturer
                      </button>
                    )}
                  </div>
                )}
              </div>
              {p.resolvedDate && (
                <div style={{ marginTop: 8, fontSize: 12, color: '#66bb6a' }}>
                  ✓ Résolu le {new Date(p.resolvedDate).toLocaleDateString('fr-FR')}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="right-panel">
          <div className="panel-card">
            <h4>État des Machines</h4>
            <div className="machine-status-list">
              {machines.map(m => (
                <div className="machine-item" key={m.id}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{m.id}</div>
                    <div style={{ fontSize: 11, color: 'var(--outline)' }}>{m.name}</div>
                  </div>
                  <div className="machine-dot" style={{
                    background: m.status === 'active' ? '#66bb6a' : m.status === 'panne' ? '#ff6b6b' : '#FFB300',
                    boxShadow: `0 0 8px ${m.status === 'active' ? '#66bb6a' : m.status === 'panne' ? '#ff6b6b' : '#FFB300'}`
                  }}></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Déclarer une Panne</h3>
              <button className="icon-btn" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Machine</label>
                <select required value={form.machine} onChange={e => setForm({ ...form, machine: e.target.value })} id="panne-machine">
                  <option value="">Sélectionner une machine</option>
                  {machines.map(m => <option key={m.id} value={m.id}>{m.id} - {m.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Titre</label>
                <input required placeholder="Description courte" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} id="panne-title" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea placeholder="Détails..." value={form.desc} onChange={e => setForm({ ...form, desc: e.target.value })} id="panne-desc" />
              </div>
              <div className="form-group">
                <label>Priorité</label>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} id="panne-priority">
                  <option value="low">Faible</option><option value="normal">Normal</option><option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="flex gap-12" style={{ marginTop: 24 }}>
                <button type="submit" className="btn btn-primary" id="submit-panne">Soumettre</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
