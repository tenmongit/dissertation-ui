import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppProviders } from './providers/AppProviders'
import { env } from '@shared/config/env'
import '@shared/ui/global.css'

/** Start the mock REST API (MSW) before the app makes its first request. */
async function enableMocking() {
  if (!env.enableMocks) return
  const { worker } = await import('@mocks/browser')
  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  })
}

void enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppProviders />
    </StrictMode>,
  )
})
