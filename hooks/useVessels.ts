// hooks/useVessels.ts
'use client'

import { useEffect, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { fetchVessels, fetchDomesticTrips } from '@/lib/api'
import toast from 'react-hot-toast'

export function useVessels() {
  const { vessels, domesticTrips, isLoading, setVessels, setDomesticTrips, setLoading } = useAppStore()

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [v, d] = await Promise.all([fetchVessels(), fetchDomesticTrips()])
      setVessels(v)
      setDomesticTrips(d)
    } catch (err: any) {
      toast.error('Gagal memuat data: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [setVessels, setDomesticTrips, setLoading])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { vessels, domesticTrips, isLoading, refresh }
}
