import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Pannes from './pages/Pannes'
import Achats from './pages/Achats'
import Taches from './pages/Taches'
import Calendrier from './pages/Calendrier'
import Nettoyage from './pages/Nettoyage'
import Parametres from './pages/Parametres'

export default function App() {
  const [user, setUser] = useState(null)

  if (!user) {
    return <Login onLogin={setUser} />
  }

  return (
    <Layout user={user} onLogout={() => setUser(null)}>
      <Routes>
        <Route path="/" element={<Dashboard user={user} />} />
        <Route path="/pannes" element={<Pannes user={user} />} />
        <Route path="/achats" element={<Achats user={user} />} />
        <Route path="/taches" element={<Taches user={user} />} />
        <Route path="/calendrier" element={<Calendrier />} />
        <Route path="/nettoyage" element={<Nettoyage />} />
        <Route path="/parametres" element={<Parametres user={user} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  )
}
