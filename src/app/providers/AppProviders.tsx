import { I18nextProvider } from 'react-i18next'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router'
import { i18n } from '@shared/i18n'
import { router } from '../router'
import { store } from '../store'

/** Wires the global services: state store, translations, router. */
export function AppProviders() {
  return (
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <RouterProvider router={router} />
      </I18nextProvider>
    </Provider>
  )
}
