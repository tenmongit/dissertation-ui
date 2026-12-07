import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { env } from '../config/env'

/**
 * Single RTK Query API for the whole app (data-access layer).
 * Features add their own endpoints with `baseApi.injectEndpoints(...)`,
 * so no feature has to know about another feature's endpoints.
 * Tags let one feature's mutation refresh another feature's cached data.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: env.apiBaseUrl }),
  tagTypes: ['Session', 'Scenario', 'Run', 'Analytics'],
  endpoints: () => ({}),
})
