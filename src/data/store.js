// Mock data store for BNZ Connect
export const USERS = [
  { id: 1, name: 'Oussema', role: 'Responsable', dept: 'Direction', email: 'oussema@bnz.tn', initials: 'OU' },
  { id: 2, name: 'Mohamed Salah', role: 'Responsable', dept: 'Maintenance', email: 'msalah@bnz.tn', initials: 'MS' },
  { id: 3, name: 'Riadh', role: 'Responsable', dept: 'Production', email: 'riadh@bnz.tn', initials: 'RI' },
  { id: 4, name: 'Alaeddine', role: 'Logistique', dept: 'Logistique', email: 'alaeddine@bnz.tn', initials: 'AL' },
  { id: 5, name: 'Aymen', role: 'Logistique', dept: 'Logistique', email: 'aymen@bnz.tn', initials: 'AY' },
  { id: 6, name: 'M. Aymen', role: 'IT', dept: 'IT', email: 'maymen@bnz.tn', initials: 'MA' },
  { id: 7, name: 'Wiem', role: 'IT', dept: 'IT', email: 'wiem@bnz.tn', initials: 'WI' },
  { id: 8, name: 'Louay', role: 'IT', dept: 'IT', email: 'louay@bnz.tn', initials: 'LO' },
  { id: 9, name: 'Firas', role: 'Opérateur', dept: 'Production', email: 'firas@bnz.tn', initials: 'FI' },
  { id: 10, name: 'Marwene', role: 'Opérateur', dept: 'Production', email: 'marwene@bnz.tn', initials: 'MA' },
  { id: 11, name: 'Nizar', role: 'Opérateur', dept: 'Production', email: 'nizar@bnz.tn', initials: 'NI' },
  { id: 12, name: 'Souhail', role: 'Opérateur', dept: 'Production', email: 'souhail@bnz.tn', initials: 'SO' },
  { id: 13, name: 'Adam', role: 'Opérateur', dept: 'Production', email: 'adam@bnz.tn', initials: 'AD' },
  { id: 14, name: 'Ammar', role: 'Nettoyage', dept: 'Nettoyage', email: 'ammar@bnz.tn', initials: 'AM' },
]

export const MACHINES = [
  { id: 'T22', name: 'Tour CNC T22', type: 'CNC', status: 'active' },
  { id: 'T15', name: 'Tour CNC T15', type: 'CNC', status: 'panne' },
  { id: 'F3', name: 'Fraiseuse CNC F3', type: 'CNC', status: 'active' },
  { id: 'TM1', name: 'Tour Manuel 1', type: 'Manuel', status: 'active' },
  { id: 'TM2', name: 'Tour Manuel 2', type: 'Manuel', status: 'active' },
  { id: 'FM1', name: 'Fraiseuse Manuelle 1', type: 'Manuel', status: 'maintenance' },
  { id: 'PM1', name: 'Perceuse Manuelle 1', type: 'Manuel', status: 'active' },
  { id: 'PM2', name: 'Perceuse Manuelle 2', type: 'Manuel', status: 'active' },
]

export const INITIAL_PANNES = [
  { id: 1, machine: 'T15', title: 'Axe Y bloqué', desc: 'L\'axe Y ne répond plus après démarrage', reporter: 'Firas', assignee: 'Mohamed Salah', priority: 'urgent', status: 'en_cours', date: '2026-04-21T08:30:00', dept: 'Maintenance' },
  { id: 2, machine: 'F3', title: 'Fuite hydraulique', desc: 'Fuite au niveau du circuit hydraulique principal', reporter: 'Marwene', assignee: null, priority: 'normal', status: 'en_attente', date: '2026-04-21T10:15:00', dept: 'Maintenance' },
  { id: 3, machine: 'T22', title: 'Erreur servo-moteur', desc: 'Alarme servo persistante code E450', reporter: 'Nizar', assignee: 'Mohamed Salah', priority: 'urgent', status: 'en_cours', date: '2026-04-20T14:00:00', dept: 'Maintenance' },
  { id: 4, machine: 'FM1', title: 'Broche usée', desc: 'Jeu excessif sur la broche principale', reporter: 'Souhail', assignee: 'Riadh', priority: 'low', status: 'resolu', date: '2026-04-19T09:00:00', dept: 'Maintenance' },
  { id: 5, machine: 'TM1', title: 'Problème électrique', desc: 'Court-circuit intermittent', reporter: 'Adam', assignee: null, priority: 'normal', status: 'en_attente', date: '2026-04-21T11:45:00', dept: 'Maintenance' },
]

export const INITIAL_ACHATS = [
  { id: 1, ref: 'ACH-2026-001', item: 'Roulement à billes SKF 6205', demandeur: 'Mohamed Salah', dept: 'Maintenance', montant: 250, status: 'approuve', date: '2026-04-18', validateur: 'Oussema' },
  { id: 2, ref: 'ACH-2026-002', item: 'Huile hydraulique ISO 46 (20L)', demandeur: 'Alaeddine', dept: 'Logistique', montant: 180, status: 'commande', date: '2026-04-19', validateur: 'Oussema' },
  { id: 3, ref: 'ACH-2026-003', item: 'Plaquettes carbure CNMG120408', demandeur: 'Firas', dept: 'Production', montant: 420, status: 'en_attente', date: '2026-04-20', validateur: null },
  { id: 4, ref: 'ACH-2026-004', item: 'Câble réseau Cat6 (100m)', demandeur: 'M. Aymen', dept: 'IT', montant: 85, status: 'livre', date: '2026-04-15', validateur: 'Oussema' },
  { id: 5, ref: 'ACH-2026-005', item: 'Joint torique Viton 50x3', demandeur: 'Mohamed Salah', dept: 'Maintenance', montant: 35, status: 'en_attente', date: '2026-04-21', validateur: null },
]

export const INITIAL_TACHES = [
  { id: 1, title: 'Vérifier pression hydraulique F3', assignee: 'Mohamed Salah', dept: 'Maintenance', priority: 'urgent', status: 'todo', due: '2026-04-22' },
  { id: 2, title: 'Inventaire pièces de rechange', assignee: 'Alaeddine', dept: 'Logistique', priority: 'normal', status: 'todo', due: '2026-04-23' },
  { id: 3, title: 'Mise à jour firmware CNC T22', assignee: 'M. Aymen', dept: 'IT', priority: 'normal', status: 'in_progress', due: '2026-04-22' },
  { id: 4, title: 'Calibration axe Z Tour T15', assignee: 'Mohamed Salah', dept: 'Maintenance', priority: 'urgent', status: 'in_progress', due: '2026-04-21' },
  { id: 5, title: 'Réception commande huile', assignee: 'Aymen', dept: 'Logistique', priority: 'low', status: 'done', due: '2026-04-20' },
  { id: 6, title: 'Backup serveur production', assignee: 'Wiem', dept: 'IT', priority: 'normal', status: 'todo', due: '2026-04-24' },
  { id: 7, title: 'Rapport mensuel pannes', assignee: 'Riadh', dept: 'Maintenance', priority: 'low', status: 'todo', due: '2026-04-25' },
  { id: 8, title: 'Installation poste opérateur', assignee: 'Louay', dept: 'IT', priority: 'normal', status: 'in_progress', due: '2026-04-22' },
]

export const CLEANING_ZONES = [
  { id: 1, zone: 'Atelier CNC', status: 'done', time: '06:00 - 07:00' },
  { id: 2, zone: 'Atelier Manuel', status: 'in_progress', time: '07:00 - 08:00' },
  { id: 3, zone: 'Bureau Direction', status: 'todo', time: '08:00 - 08:30' },
  { id: 4, zone: 'Salle Serveur', status: 'todo', time: '08:30 - 09:00' },
  { id: 5, zone: 'Réfectoire', status: 'todo', time: '12:00 - 13:00' },
  { id: 6, zone: 'Vestiaires', status: 'todo', time: '13:00 - 13:30' },
  { id: 7, zone: 'Entrepôt Logistique', status: 'todo', time: '14:00 - 15:00' },
  { id: 8, zone: 'Couloirs et Sanitaires', status: 'todo', time: '15:00 - 16:00' },
]

export const STATUS_MAP = {
  en_attente: { label: 'En attente', class: 'status-pending' },
  en_cours: { label: 'En cours', class: 'status-progress' },
  resolu: { label: 'Résolu', class: 'status-done' },
  approuve: { label: 'Approuvé', class: 'status-done' },
  commande: { label: 'Commandé', class: 'status-progress' },
  livre: { label: 'Livré', class: 'status-done' },
  todo: { label: 'À faire', class: 'status-pending' },
  in_progress: { label: 'En cours', class: 'status-progress' },
  done: { label: 'Terminé', class: 'status-done' },
}

export const PRIORITY_MAP = {
  urgent: { label: 'Urgent', class: 'status-urgent' },
  normal: { label: 'Normal', class: 'status-progress' },
  low: { label: 'Faible', class: 'status-done' },
}
