import { create } from 'zustand'
import { supabase } from '../lib/supabase'

interface OnboardingState {
  isActive: boolean
  currentStep: number
  completed: boolean
  skipped: boolean
  userId: string | null
  
  // Actions
  setUserId: (userId: string) => void
  startOnboarding: () => void
  nextStep: () => void
  prevStep: () => void
  skipOnboarding: () => Promise<void>
  completeOnboarding: () => Promise<void>
  goToStep: (step: number) => void
  loadOnboardingState: (userId: string) => Promise<void>
}

export const useOnboarding = create<OnboardingState>((set, get) => ({
  isActive: false,
  currentStep: 0,
  completed: false,
  skipped: false,
  userId: null,

  setUserId: (userId: string) => set({ userId }),

  startOnboarding: () => set({ isActive: true, currentStep: 0 }),

  nextStep: () => {
    const { currentStep } = get()
    set({ currentStep: currentStep + 1 })
  },

  prevStep: () => {
    const { currentStep } = get()
    if (currentStep > 0) {
      set({ currentStep: currentStep - 1 })
    }
  },

  goToStep: (step: number) => set({ currentStep: step }),

  skipOnboarding: async () => {
    const { userId } = get()
    if (!userId) return

    try {
      await supabase
        .from('user_workspaces')
        .update({
          onboarding_skipped: true,
          onboarding_step: 999,
          last_onboarding_date: new Date().toISOString()
        })
        .eq('user_id', userId)

      set({ isActive: false, skipped: true })
    } catch (error) {
      console.error('Error skipping onboarding:', error)
    }
  },

  completeOnboarding: async () => {
    const { userId } = get()
    if (!userId) return

    try {
      await supabase
        .from('user_workspaces')
        .update({
          onboarding_completed: true,
          onboarding_step: 999,
          last_onboarding_date: new Date().toISOString()
        })
        .eq('user_id', userId)

      set({ isActive: false, completed: true })
    } catch (error) {
      console.error('Error completing onboarding:', error)
    }
  },

  loadOnboardingState: async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_workspaces')
        .select('onboarding_completed, onboarding_step, onboarding_skipped')
        .eq('user_id', userId)
        .maybeSingle()

      if (error) throw error

      if (data) {
        const shouldShowOnboarding = !data.onboarding_completed && !data.onboarding_skipped
        set({
          userId,
          completed: data.onboarding_completed || false,
          skipped: data.onboarding_skipped || false,
          currentStep: data.onboarding_step || 0,
          isActive: shouldShowOnboarding
        })
      }
    } catch (error) {
      console.error('Error loading onboarding state:', error)
    }
  }
}))
