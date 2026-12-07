import { createBrowserRouter } from 'react-router'
import { AppShell } from './layout/AppShell'

/**
 * Routes. Each page is lazy-loaded, so its code is downloaded only when the
 * user opens it.
 */
export const router = createBrowserRouter([
  {
    path: '/login',
    lazy: async () => ({ Component: (await import('@pages/login')).LoginPage }),
  },
  {
    path: '/',
    Component: AppShell,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@pages/dashboard')).DashboardPage }),
      },
      {
        path: 'scenarios',
        lazy: async () => ({ Component: (await import('@pages/scenarios')).ScenariosPage }),
      },
      {
        path: 'scenarios/:scenarioId',
        lazy: async () => ({
          Component: (await import('@pages/scenario-editor')).ScenarioEditorPage,
        }),
      },
      {
        path: 'runs/:runId',
        lazy: async () => ({ Component: (await import('@pages/run-result')).RunResultPage }),
      },
      {
        path: 'analytics',
        lazy: async () => ({ Component: (await import('@pages/analytics')).AnalyticsPage }),
      },
      {
        path: 'notifications',
        lazy: async () => ({
          Component: (await import('@pages/notifications')).NotificationsPage,
        }),
      },
      {
        path: 'settings',
        lazy: async () => ({ Component: (await import('@pages/settings')).SettingsPage }),
      },
      {
        path: 'profile',
        lazy: async () => ({ Component: (await import('@pages/profile')).ProfilePage }),
      },
      {
        path: '*',
        lazy: async () => ({ Component: (await import('@pages/not-found')).NotFoundPage }),
      },
    ],
  },
])
