import { createAction } from '@reduxjs/toolkit'

/**
 * Domain events shared between features. They are the only contract between
 * the feature that publishes an event and the features that react to it.
 */
export const appEvents = {
  runFinished: createAction<{
    runId: string
    scenarioId: string
    status: 'done' | 'failed'
    violations: number
  }>('events/runFinished'),
}
