// lib/store.ts
import { create } from 'zustand'
import type { Vessel, DomesticTrip } from '@/types'

interface AppState {
  vessels: Vessel[]
  domesticTrips: DomesticTrip[]
  isLoading: boolean
  setVessels: (vessels: Vessel[]) => void
  setDomesticTrips: (trips: DomesticTrip[]) => void
  setLoading: (loading: boolean) => void
  updateVessel: (id: string, data: Partial<Vessel>) => void
}

export const useAppStore = create<AppState>((set) => ({
  vessels: [],
  domesticTrips: [],
  isLoading: false,
  setVessels: (vessels) => set({ vessels }),
  setDomesticTrips: (domesticTrips) => set({ domesticTrips }),
  setLoading: (isLoading) => set({ isLoading }),
  updateVessel: (id, data) =>
    set((state) => ({
      vessels: state.vessels.map((v) =>
        v.id === id ? { ...v, ...data } : v
      ),
    })),
}))
