import { useState, useEffect } from 'react'
import { Plus, X, GripVertical } from 'lucide-react'
import { getTaches, createTache, updateTache, getUsers } from '../services/api'

const PRIORITY_MAP = { urgent: { label: 'Urgent', class: 'status-urgent' }, normal: { label: 'Normal', class: 'status-progress' }, low: { label: 'Faible', class: 'status-done' } }
const COLUMNS = [
  { id: 'todo', title: 'À faire', color: '#FFB300' },
  { id: 'in_progress', title: 'En cours', color: '#42a5f5' },
  { id: 'done', title: 'Terminé', color: '#66bb6a' },
]

export default function Taches({ user }) {
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', assignee: '', assigneeId: '', dept: 'Maintenance', priority: 'normal', due: '' })
  const [dragId, setDragId] = useState(null)

  const load = () => {
    getTaches().then(setTasks).catch(() => {})
    getUsers().then(setUsers).catch(() => {})
  }
  useEffect(() => { load() }, [])

  const handleDrop = async (colId) => {
    if (dragId !== null) {
      await updateTache(dragId, { status: colId })
      setDragId(null)
      load()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const selectedUser = users.find(u => u.name === form.assignee)
    await createTache({ ...form, assigneeId: selectedUser?.id, createdBy: user.name })
    setShowModal(false)
    setForm({ title: '', assignee: '', assigneeId: '', dept: 'Maintenance', priority: 'normal', due: '' })
    load()
  }

  // Role restriction: only Responsable/IT can create tasks
  const canCreate = ['Responsable', 'IT'].includes(user.role)

  return (
    <div>
      <div className="page-header">
        <div><h2>Passation des Tâches</h2><p>Kanban de suivi inter-départements</p></div>
        {canCreate && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)} id="new-task-btn"><Plus size={18} /> Nouvelle Tâche</button>
        )}
      </div>

      <div className="kanban-board">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.id)
          return (
            <div className="kanban-column" key={col.id} onDragOver={e => e.preventDefault()} onDrop={() => handleDrop(col.id)}>
              <div className="kanban-column-header">
                <h4><span style={{ width: 8, height: 8, borderRadius: '50%', background: col.color, display: 'inline-block', boxShadow: `0 0 8px ${col.color}` }}></span>{col.title}</h4>
                <span className="count">{colTasks.length}</span>
              </div>
              {colTasks.map(task => (
                <div className="task-card" key={task.id} draggable onDragStart={() => setDragId(task.id)}>
                  <div className="flex items-center gap-8" style={{ marginBottom: 4 }}>
                    <GripVertical size={14} style={{ color: 'var(--outline)', cursor: 'grab' }} />
                    <span className={`dept-tag dept-${task.dept.toLowerCase()}`}>{task.dept}</span>
                  </div>
                  <h5>{task.title}</h5>
                  <div className="task-meta">
                    <div className="assignee">
                      <div className="assignee-avatar">{task.assignee?.slice(0, 2).toUpperCase()}</div>
                      {task.assignee}
                    </div>
                    <span className={`status-badge ${PRIORITY_MAP[task.priority]?.class}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                      {PRIORITY_MAP[task.priority]?.label}
                    </span>
                  </div>
                  {task.due && <div style={{ fontSize: 11, color: 'var(--outline)', marginTop: 8 }}>Échéance: {task.due}</div>}
                </div>
              ))}
            </div>
          )
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Nouvelle Tâche</h3><button className="icon-btn" onClick={() => setShowModal(false)}><X size={18} /></button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Titre</label><input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Description de la tâche" id="task-title" /></div>
              <div className="grid-2">
                <div className="form-group"><label>Assigné à</label>
                  <select value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })} id="task-assignee">
                    <option value="">Sélectionner</option>
                    {users.map(u => <option key={u.id} value={u.name}>{u.name} ({u.dept})</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Département</label>
                  <select value={form.dept} onChange={e => setForm({ ...form, dept: e.target.value })} id="task-dept"><option>Maintenance</option><option>Logistique</option><option>IT</option><option>Nettoyage</option></select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Priorité</label>
                  <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} id="task-priority"><option value="low">Faible</option><option value="normal">Normal</option><option value="urgent">Urgent</option></select>
                </div>
                <div className="form-group"><label>Échéance</label><input type="date" value={form.due} onChange={e => setForm({ ...form, due: e.target.value })} id="task-due" /></div>
              </div>
              <div className="flex gap-12" style={{ marginTop: 24 }}>
                <button type="submit" className="btn btn-primary" id="submit-task">Créer</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
