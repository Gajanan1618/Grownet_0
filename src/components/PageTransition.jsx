import { useLocation } from 'react-router-dom'

/**
 * Wraps each route's page so navigating between Home / Grow / Buy fades
 * and lifts in, instead of the default instant hard-cut. Keyed by pathname
 * so React remounts (and re-triggers the animation) on every navigation.
 */
export default function PageTransition({ children }) {
  const location = useLocation()
  return (
    <div key={location.pathname} className="animate-slide-up motion-reduce:animate-none">
      {children}
    </div>
  )
}
