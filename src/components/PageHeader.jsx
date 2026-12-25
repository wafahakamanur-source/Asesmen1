import { getTodayLabel } from '../utils/date.js'
import Icon from './Icon.jsx'

export default function PageHeader({ breadcrumb, isDark, onToggleTheme }) {
  return (
    <header className="topbar">
      <div className="breadcrumb">{breadcrumb}</div>
      <div className="topbar-right">
        <span className="today-label">{getTodayLabel()}</span>
        <button
          className="theme-toggle"
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Gunakan tema terang' : 'Gunakan tema gelap'}
          aria-pressed={isDark}
        >
          <Icon name={isDark ? 'sun' : 'moon'} size={16} />
          <span>{isDark ? 'Terang' : 'Gelap'}</span>
        </button>
      </div>
    </header>
  )
}
