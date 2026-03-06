'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase'
import AvatarSelector from '@/components/game/AvatarSelector'
import type { AvatarType } from '@/types'

export default function AvatarPage() {
  const router = useRouter()
  const [selected, setSelected] = useState<AvatarType | null>(null)
  const [loading, setLoading] = useState(false)

  const handleConfirm = async (avatar: AvatarType) => {
    setSelected(avatar)
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('profiles')
        .update({ avatar })
        .eq('id', user.id)

      if (error) throw error
      toast.success('Avatar chosen! Your quest begins!')
      router.push('/dashboard')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save avatar'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-fantasy px-4 py-12">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-purple-900/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-indigo-900/15 rounded-full blur-3xl" />
      </div>

      <div className="max-w-3xl mx-auto relative z-10">
        <div className="text-center mb-10 animate-slide-up">
          <div className="text-6xl mb-4 animate-float">🏰</div>
          <h1 className="font-fantasy text-4xl font-bold gradient-text-gold mb-2">
            Choose Your Champion
          </h1>
          <p className="text-slate-400 max-w-md mx-auto">
            Select the avatar that embodies your spirit. Your champion will represent
            you throughout your CAT Quest journey.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 sm:p-8 animate-scale-in">
          <AvatarSelector
            onSelect={handleConfirm}
            selected={selected}
            loading={loading}
          />
        </div>

        <div className="text-center mt-6 text-slate-600 text-xs">
          You can change your avatar later from your profile settings
        </div>
      </div>
    </div>
  )
}
