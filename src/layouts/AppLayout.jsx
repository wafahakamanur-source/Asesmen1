import { useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import Icon from '../components/Icon.jsx'
import { useProjects } from '../hooks/projectHooks.js'
import '../styles/app.css'

export default function AppLayout({ children }) {
  const { notification, setNotification } = useProjects()
  const [isDark, setIsDark] = useState(false)

  return (
    <div className="app-shell" data-theme={isDark ? 'dark' : 'light'}>
      <Sidebar />
      <main className="main-content">
        {typeof children === 'function'
          ? children({ isDark, onToggleTheme: () => setIsDark((current) => !current) })
          : children}
        <footer className="app-footer">
          <span>© 2026 Mosaic</span>
          <span>Hak cipta dilindungi</span>
        </footer>
      </main>
      {notification && (
        <div
          className={`toast toast-${notification.type}`}
          role={notification.type === 'error' ? 'alert' : 'status'}
          aria-live={notification.type === 'error' ? 'assertive' : 'polite'}
        >
          <span className="toast-icon">
            <Icon name={notification.type === 'error' ? 'close' : 'check'} size={16} />
          </span>
          <span>{notification.message}</span>
          <button type="button" onClick={() => setNotification(null)} aria-label="Tutup">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
