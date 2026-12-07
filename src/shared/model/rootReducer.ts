import { combineSlices } from '@reduxjs/toolkit'
import { baseApi } from '../api/baseApi'

/**
 * Slices that features inject at runtime. Each feature adds its key here with
 * TypeScript declaration merging:
 *
 *   declare module '@shared/model' {
 *     interface LazyLoadedSlices extends WithSlice<typeof authSlice> {}
 *   }
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface LazyLoadedSlices {}

/**
 * Root reducer. Lives in `shared` (not `app`) so that features can inject their
 * slices into it without importing the `app` layer.
 */
export const rootReducer = combineSlices(baseApi).withLazyLoadedSlices<LazyLoadedSlices>()

export type RootState = ReturnType<typeof rootReducer>
