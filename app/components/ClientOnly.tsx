import {useEffect, useState} from 'react'

export function useClientHydrated() {
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  return hydrated
}

interface ClientOnlyProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  /** Useful for tests to bypass the hydration hook */
  hydratedOverride?: boolean
}

export function ClientOnly({ children, fallback = null, hydratedOverride }: ClientOnlyProps) {
  const hydratedFromHook = useClientHydrated()
  const hydrated = hydratedOverride !== undefined ? hydratedOverride : hydratedFromHook
  return hydrated ? <>{children}</> : <>{fallback}</>
}
