import { useTracker } from '#/hooks/useTracker'

/** Mount once near the root to record the visit for the session. */
export const SpaceshipPageviewTracker = () => {
  useTracker()
  return null
}
