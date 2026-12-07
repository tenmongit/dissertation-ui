import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router'
import { SUPPORTED_LANGUAGES } from '@shared/i18n'
import styles from './AppShell.module.css'

const NAV_ITEMS = [
  { to: '/', key: 'nav.dashboard', end: true },
  { to: '/scenarios', key: 'nav.scenarios' },
  { to: '/analytics', key: 'nav.analytics' },
  { to: '/notifications', key: 'nav.notifications' },
  { to: '/settings', key: 'nav.settings' },
  { to: '/profile', key: 'nav.profile' },
] as const

/** Persistent layout: sidebar navigation, top bar, and the routed page. */
export function AppShell() {
  const { t, i18n } = useTranslation()

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <strong>{t('appName')}</strong>
          <span>{t('appTagline')}</span>
        </div>
        <nav aria-label="Main">
          <ul className={styles.nav}>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={'end' in item}
                  className={({ isActive }) => (isActive ? styles.active : undefined)}
                >
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <span className={styles.demo}>{t('demoData')}</span>
          <label className={styles.lang}>
            <span>{t('language')}</span>
            <select
              value={i18n.language}
              onChange={(e) => void i18n.changeLanguage(e.target.value)}
            >
              {SUPPORTED_LANGUAGES.map((lng) => (
                <option key={lng} value={lng}>
                  {lng.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
        </header>
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
