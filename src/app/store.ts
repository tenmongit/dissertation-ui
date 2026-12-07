import { configureStore } from '@reduxjs/toolkit'
import { baseApi } from '@shared/api'
import { listenerMiddleware, rootReducer } from '@shared/model'
import { registerListeners } from './listeners'

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefault) =>
    getDefault().prepend(listenerMiddleware.middleware).concat(baseApi.middleware),
})

registerListeners()

export type AppStore = typeof store
