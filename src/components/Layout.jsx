import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, AlertTriangle, ShoppingCart, ListTodo, Calendar, SprayCan, Settings, Bell, Search, LogOut, X, Wifi, WifiOff } from 'lucide-react'
import { useWebSocket } from '../hooks/useWebSocket'

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/pannes', icon: AlertTriangle, label: 'Pannes', badge: 3 },
  { to: '/achats', icon: ShoppingCart, label: 'Achats', badge: 2 },
  { to: '/taches', icon: ListTodo, label: 'Tâches', badge: 5 },
  { to: '/calendrier', icon: Calendar, label: 'Calendrier' },
  { to: '/nettoyage', icon: SprayCan, label: 'Nettoyage' },
]

export default function Layout({ user, onLogout, children }) {
  const { notifications, connected, clearNotifications } = useWebSocket(user)
  const [showNotifs, setShowNotifs] = useState(false)
  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">BZ</div>
          <div>
            <h1>BNZ Connect</h1>
            <span>Industrial Platform</span>
          </div>
        </div>

        <nav className="nav-section">
          <div className="nav-section-title">Menu Principal</div>
          {NAV_ITEMS.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              end={item.to === '/'}>
              <item.icon size={18} />
              {item.label}
              {item.badge && <span className="badge">{item.badge}</span>}
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', padding: '16px' }}>
          <NavLink to="/parametres" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Settings size={18} /> Paramètres
          </NavLink>
          <div className="nav-item" onClick={onLogout} style={{ cursor: 'pointer' }}>
            <LogOut size={18} />
            Déconnexion
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div className="search-box">
            <Search size={16} />
            <input placeholder="Rechercher machines, pannes, tâches..." />
          </div>
          <div className="topbar-actions">
            {/* WebSocket status indicator */}
            <div title={connected ? 'Connecté en temps réel' : 'Déconnecté'} style={{
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: 11, color: connected ? '#66bb6a' : '#ff6b6b',
              padding: '4px 8px', borderRadius: 6,
              background: connected ? 'rgba(67,160,71,0.1)' : 'rgba(255,107,107,0.1)'
            }}>
              {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
              {connected ? 'Live' : 'Offline'}
            </div>

            {/* Notifications bell */}
            <div style={{ position: 'relative' }}>
              <button className="icon-btn" id="notifications-btn"
                onClick={() => setShowNotifs(!showNotifs)}>
                <Bell size={18} />
                {unreadCount > 0 && <span className="notif-dot">{unreadCount > 9 ? '9+' : unreadCount}</span>}
              </button>

              {/* Notification Panel */}
              {showNotifs && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 90 }}
                    onClick={() => setShowNotifs(false)} />
                  <div className="notif-panel">
                    <div className="notif-panel-header">
                      <h4>Notifications</h4>
                      <div className="flex gap-8">
                        {notifications.length > 0 && (
                          <button className="btn btn-sm btn-secondary" onClick={clearNotifications}
                            style={{ fontSize: 11, padding: '4px 8px' }}>
                            Tout effacer
                          </button>
                        )}
                        <button className="icon-btn" onClick={() => setShowNotifs(false)}>
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="notif-panel-body">
                      {notifications.length === 0 && (
                        <div style={{ padding: 24, textAlign: 'center', color: 'var(--outline)' }}>
                          <Bell size={28} style={{ opacity: 0.3, marginBottom: 8 }} />
                          <p>Aucune notification</p>
                        </div>
                      )}
                      {notifications.map((n, i) => (
                        <div key={n.id || i} className={`notif-item ${!n.read ? 'unread' : ''}`}>
                          <div className="notif-icon" style={{
                            background: n.type === 'panne' ? 'rgba(255,107,107,0.15)' :
                              n.type === 'resolved' ? 'rgba(67,160,71,0.15)' :
                              n.type === 'achat' || n.type === 'achat_approved' ? 'rgba(30,136,229,0.15)' :
                              n.type === 'tache' ? 'rgba(255,179,0,0.15)' :
                              'rgba(114,212,239,0.15)'
                          }}>
                            {n.type === 'panne' ? <AlertTriangle size={14} color="#ff6b6b" /> :
                              n.type === 'resolved' ? <AlertTriangle size={14} color="#66bb6a" /> :
                              n.type === 'achat' || n.type === 'achat_approved' ? <ShoppingCart size={14} color="#42a5f5" /> :
                              n.type === 'tache' ? <ListTodo size={14} color="#FFB300" /> :
                              <Bell size={14} color="#72d4ef" />}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div className="notif-message">{n.message}</div>
                            {n.detail && <div className="notif-detail">{n.detail}</div>}
                            <div className="notif-time">
                              {new Date(n.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                          {!n.read && <div className="notif-unread-dot"></div>}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="user-avatar" title={user.name}>
              {user.initials}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  )
}
