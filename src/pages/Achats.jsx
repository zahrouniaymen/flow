import { useState, useEffect } from 'react'
import { Plus, X, Check } from 'lucide-react'
import { getAchats, createAchat, approveAchat, updateAchatStatus } from '../services/api'

const ACHAT_STATUS = {
  en_attente: { label: "En attente", class: "status-pending" },
  approuve: { label: "Approuvé", class: "status-done" },
  commande: { label: "Commandé", class: "status-progress" },
  livre: { label: "Livré", class: "status-done" },
}

export default function Achats({ user }) {
  const [achats, setAchats] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ item: '', montant: '', dept: 'Maintenance' })

  const load = () => { getAchats().then(setAchats).catch(() => {}) }
  useEffect(() => { load() }, [])

  const stats = {
    total: achats.length,
    pending: achats.filter(a => a.status === 'en_attente').length,
    approved: achats.filter(a => ['approuve', 'commande'].includes(a.status)).length,
    delivered: achats.filter(a => a.status === 'livre').length,
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await createAchat({ item: form.item, montant: Number(form.montant), dept: form.dept, demandeur: user.name, demandeurId: user.id })
    setShowModal(false)
    setForm({ item: '', montant: '', dept: 'Maintenance' })
    load()
  }

  const handleApprove = async (id) => {
    await approveAchat(id, user.name)
    load()
  }

  const handleStatusChange = async (id, status) => {
    await updateAchatStatus(id, status)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <div><h2>Gestion des Achats</h2><p>Suivi des demandes et commandes</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)} id="new-achat-btn"><Plus size={18} /> Nouvelle Demande</button>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total', value: stats.total, color: '#42a5f5', bg: 'rgba(30,136,229,0.12)' },
          { label: 'En attente', value: stats.pending, color: '#FFB300', bg: 'rgba(255,179,0,0.12)' },
          { label: 'Approuvées', value: stats.approved, color: '#66bb6a', bg: 'rgba(67,160,71,0.12)' },
          { label: 'Livrées', value: stats.delivered, color: '#72d4ef', bg: 'rgba(114,212,239,0.12)' },
        ].map((s, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-accent" style={{ background: s.color }}></div>
            <div className="kpi-value" style={{ color: s.color }}>{s.value}</div>
            <div className="kpi-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="glass-card">
        <table className="data-table">
          <thead><tr><th>Réf</th><th>Désignation</th><th>Demandeur</th><th>Dept</th><th>Montant</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            {achats.map(a => (
              <tr key={a.id}>
                <td style={{ fontWeight: 600, color: 'var(--tertiary)' }}>{a.ref}</td>
                <td>{a.item}</td>
                <td>{a.demandeur}</td>
                <td><span className={`dept-tag dept-${a.dept.toLowerCase()}`}>{a.dept}</span></td>
                <td style={{ fontWeight: 600 }}>{a.montant} TND</td>
                <td><span className={`status-badge ${ACHAT_STATUS[a.status]?.class}`}><span className="dot"></span>{ACHAT_STATUS[a.status]?.label}</span></td>
                <td>
                  <div className="flex gap-8">
                    {a.status === 'en_attente' && user.role === 'Responsable' && (
                      <button className="btn btn-sm btn-primary" onClick={() => handleApprove(a.id)}><Check size={14} /> Approuver</button>
                    )}
                    {a.status === 'approuve' && user.role === 'Responsable' && (
                      <button className="btn btn-sm" style={{ background: 'rgba(30,136,229,0.15)', color: '#42a5f5', border: 'none' }}
                        onClick={() => handleStatusChange(a.id, 'commande')}>Commandé</button>
                    )}
                    {a.status === 'commande' && ['Responsable', 'Logistique'].includes(user.role) && (
                      <button className="btn btn-sm" style={{ background: 'rgba(67,160,71,0.15)', color: '#66bb6a', border: 'none' }}
                        onClick={() => handleStatusChange(a.id, 'livre')}>Livré</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Nouvelle Demande d'Achat</h3><button className="icon-btn" onClick={() => setShowModal(false)}><X size={18} /></button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Désignation</label><input required placeholder="Nom de la pièce" value={form.item} onChange={e => setForm({ ...form, item: e.target.value })} id="achat-item" /></div>
              <div className="grid-2">
                <div className="form-group"><label>Montant (TND)</label><input type="number" required placeholder="0" value={form.montant} onChange={e => setForm({ ...form, montant: e.target.value })} id="achat-montant" /></div>
                <div className="form-group"><label>Département</label><select value={form.dept} onChange={e => setForm({ ...form, dept: e.target.value })} id="achat-dept"><option>Maintenance</option><option>Logistique</option><option>IT</option><option>Production</option></select></div>
              </div>
              <div className="flex gap-12" style={{ marginTop: 24 }}>
                <button type="submit" className="btn btn-primary" id="submit-achat">Soumettre</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
