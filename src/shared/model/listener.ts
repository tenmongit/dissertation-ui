import { createListenerMiddleware, type ThunkDispatch, type UnknownAction } from '@reduxjs/toolkit'
import type { RootState } from './rootReducer'

export type AppDispatch = ThunkDispatch<RootState, unknown, UnknownAction>

/**
 * Publish/subscribe between independent features.
 * A feature dispatches a shared event (see ./events.ts); another feature
 * subscribes with `startAppListening`. Neither imports the other.
 */
export const listenerMiddleware = createListenerMiddleware()

export const startAppListening = listenerMiddleware.startListening.withTypes<
  RootState,
  AppDispatch
>()
