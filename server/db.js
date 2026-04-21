import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, 'db.json')

const DEFAULT_DATA = {
  users: [
    { id: 1, name: 'Oussema', role: 'Responsable', dept: 'Direction', email: 'oussema@bnz.tn', password: 'bnz', initials: 'OU' },
    { id: 2, name: 'Mohamed Salah', role: 'Responsable', dept: 'Maintenance', email: 'msalah@bnz.tn', password: 'bnz', initials: 'MS' },
    { id: 3, name: 'Riadh', role: 'Responsable', dept: 'Production', email: 'riadh@bnz.tn', password: 'bnz', initials: 'RI' },
    { id: 4, name: 'Alaeddine', role: 'Logistique', dept: 'Logistique', email: 'alaeddine@bnz.tn', password: 'bnz', initials: 'AL' },
    { id: 5, name: 'Aymen', role: 'Logistique', dept: 'Logistique', email: 'aymen@bnz.tn', password: 'bnz', initials: 'AY' },
    { id: 6, name: 'M. Aymen', role: 'IT', dept: 'IT', email: 'maymen@bnz.tn', password: 'bnz', initials: 'MA' },
    { id: 7, name: 'Wiem', role: 'IT', dept: 'IT', email: 'wiem@bnz.tn', password: 'bnz', initials: 'WI' },
    { id: 8, name: 'Louay', role: 'IT', dept: 'IT', email: 'louay@bnz.tn', password: 'bnz', initials: 'LO' },
    { id: 9, name: 'Firas', role: 'Opérateur', dept: 'Production', email: 'firas@bnz.tn', password: 'bnz', initials: 'FI' },
    { id: 10, name: 'Marwene', role: 'Opérateur', dept: 'Production', email: 'marwene@bnz.tn', password: 'bnz', initials: 'MA' },
    { id: 11, name: 'Nizar', role: 'Opérateur', dept: 'Production', email: 'nizar@bnz.tn', password: 'bnz', initials: 'NI' },
    { id: 12, name: 'Souhail', role: 'Opérateur', dept: 'Production', email: 'souhail@bnz.tn', password: 'bnz', initials: 'SO' },
    { id: 13, name: 'Adam', role: 'Opérateur', dept: 'Production', email: 'adam@bnz.tn', password: 'bnz', initials: 'AD' },
    { id: 14, name: 'Ammar', role: 'Nettoyage', dept: 'Nettoyage', email: 'ammar@bnz.tn', password: 'bnz', initials: 'AM' },
  ],
  machines: [
    { id: 'T22', name: 'Tour CNC T22', type: 'CNC', status: 'active' },
    { id: 'T15', name: 'Tour CNC T15', type: 'CNC', status: 'panne' },
    { id: 'F3', name: 'Fraiseuse CNC F3', type: 'CNC', status: 'active' },
    { id: 'TM1', name: 'Tour Manuel 1', type: 'Manuel', status: 'active' },
    { id: 'TM2', name: 'Tour Manuel 2', type: 'Manuel', status: 'active' },
    { id: 'FM1', name: 'Fraiseuse Manuelle 1', type: 'Manuel', status: 'maintenance' },
    { id: 'PM1', name: 'Perceuse Manuelle 1', type: 'Manuel', status: 'active' },
    { id: 'PM2', name: 'Perceuse Manuelle 2', type: 'Manuel', status: 'active' },
  ],
  pannes: [
    { id: 1, machine: 'T15', title: 'Axe Y bloqué', desc: "L'axe Y ne répond plus après démarrage", reporter: 'Firas', reporterId: 9, assignee: 'Mohamed Salah', assigneeId: 2, priority: 'urgent', status: 'en_cours', date: '2026-04-21T08:30:00', dept: 'Maintenance' },
    { id: 2, machine: 'F3', title: 'Fuite hydraulique', desc: 'Fuite au niveau du circuit hydraulique principal', reporter: 'Marwene', reporterId: 10, assignee: null, assigneeId: null, priority: 'normal', status: 'en_attente', date: '2026-04-21T10:15:00', dept: 'Maintenance' },
    { id: 3, machine: 'T22', title: 'Erreur servo-moteur', desc: 'Alarme servo persistante code E450', reporter: 'Nizar', reporterId: 11, assignee: 'Mohamed Salah', assigneeId: 2, priority: 'urgent', status: 'en_cours', date: '2026-04-20T14:00:00', dept: 'Maintenance' },
    { id: 4, machine: 'FM1', title: 'Broche usée', desc: 'Jeu excessif sur la broche principale', reporter: 'Souhail', reporterId: 12, assignee: 'Riadh', assigneeId: 3, priority: 'low', status: 'resolu', date: '2026-04-19T09:00:00', dept: 'Maintenance', resolvedDate: '2026-04-20T16:00:00' },
    { id: 5, machine: 'TM1', title: 'Problème électrique', desc: 'Court-circuit intermittent', reporter: 'Adam', reporterId: 13, assignee: null, assigneeId: null, priority: 'normal', status: 'en_attente', date: '2026-04-21T11:45:00', dept: 'Maintenance' },
  ],
  achats: [
    { id: 1, ref: 'ACH-2026-001', item: 'Roulement à billes SKF 6205', demandeur: 'Mohamed Salah', demandeurId: 2, dept: 'Maintenance', montant: 250, status: 'approuve', date: '2026-04-18', validateur: 'Oussema' },
    { id: 2, ref: 'ACH-2026-002', item: 'Huile hydraulique ISO 46 (20L)', demandeur: 'Alaeddine', demandeurId: 4, dept: 'Logistique', montant: 180, status: 'commande', date: '2026-04-19', validateur: 'Oussema' },
    { id: 3, ref: 'ACH-2026-003', item: 'Plaquettes carbure CNMG120408', demandeur: 'Firas', demandeurId: 9, dept: 'Production', montant: 420, status: 'en_attente', date: '2026-04-20', validateur: null },
    { id: 4, ref: 'ACH-2026-004', item: 'Câble réseau Cat6 (100m)', demandeur: 'M. Aymen', demandeurId: 6, dept: 'IT', montant: 85, status: 'livre', date: '2026-04-15', validateur: 'Oussema' },
    { id: 5, ref: 'ACH-2026-005', item: 'Joint torique Viton 50x3', demandeur: 'Mohamed Salah', demandeurId: 2, dept: 'Maintenance', montant: 35, status: 'en_attente', date: '2026-04-21', validateur: null },
  ],
  taches: [
    { id: 1, title: 'Vérifier pression hydraulique F3', assignee: 'Mohamed Salah', assigneeId: 2, dept: 'Maintenance', priority: 'urgent', status: 'todo', due: '2026-04-22', createdBy: 'Oussema' },
    { id: 2, title: 'Inventaire pièces de rechange', assignee: 'Alaeddine', assigneeId: 4, dept: 'Logistique', priority: 'normal', status: 'todo', due: '2026-04-23', createdBy: 'Oussema' },
    { id: 3, title: 'Mise à jour firmware CNC T22', assignee: 'M. Aymen', assigneeId: 6, dept: 'IT', priority: 'normal', status: 'in_progress', due: '2026-04-22', createdBy: 'Riadh' },
    { id: 4, title: 'Calibration axe Z Tour T15', assignee: 'Mohamed Salah', assigneeId: 2, dept: 'Maintenance', priority: 'urgent', status: 'in_progress', due: '2026-04-21', createdBy: 'Riadh' },
    { id: 5, title: 'Réception commande huile', assignee: 'Aymen', assigneeId: 5, dept: 'Logistique', priority: 'low', status: 'done', due: '2026-04-20', createdBy: 'Alaeddine' },
    { id: 6, title: 'Backup serveur production', assignee: 'Wiem', assigneeId: 7, dept: 'IT', priority: 'normal', status: 'todo', due: '2026-04-24', createdBy: 'M. Aymen' },
    { id: 7, title: 'Rapport mensuel pannes', assignee: 'Riadh', assigneeId: 3, dept: 'Maintenance', priority: 'low', status: 'todo', due: '2026-04-25', createdBy: 'Oussema' },
    { id: 8, title: 'Installation poste opérateur', assignee: 'Louay', assigneeId: 8, dept: 'IT', priority: 'normal', status: 'in_progress', due: '2026-04-22', createdBy: 'M. Aymen' },
  ],
  nettoyage: [
    { id: 1, zone: 'Atelier CNC', status: 'done', time: '06:00 - 07:00', date: '2026-04-21' },
    { id: 2, zone: 'Atelier Manuel', status: 'in_progress', time: '07:00 - 08:00', date: '2026-04-21' },
    { id: 3, zone: 'Bureau Direction', status: 'todo', time: '08:00 - 08:30', date: '2026-04-21' },
    { id: 4, zone: 'Salle Serveur', status: 'todo', time: '08:30 - 09:00', date: '2026-04-21' },
    { id: 5, zone: 'Réfectoire', status: 'todo', time: '12:00 - 13:00', date: '2026-04-21' },
    { id: 6, zone: 'Vestiaires', status: 'todo', time: '13:00 - 13:30', date: '2026-04-21' },
    { id: 7, zone: 'Entrepôt Logistique', status: 'todo', time: '14:00 - 15:00', date: '2026-04-21' },
    { id: 8, zone: 'Couloirs et Sanitaires', status: 'todo', time: '15:00 - 16:00', date: '2026-04-21' },
  ],
  notifications: [],
  nextId: 100
}

/** Read database */
export function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DATA, null, 2))
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
}

/** Write database */
export function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
}

/** Get next unique ID */
export function getNextId() {
  const db = readDb()
  db.nextId = (db.nextId || 100) + 1
  writeDb(db)
  return db.nextId
}
