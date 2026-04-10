import { createClient } from '@/lib/supabase/server'
import { HeaderClient } from './HeaderClient'

export async function Header() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('company_name, subscription_tier')
      .eq('id', user.id)
      .single()
    profile = data
  }

  return (
    <HeaderClient
      email={user?.email ?? ''}
      companyName={profile?.company_name ?? null}
      tier={profile?.subscription_tier ?? 'free'}
    />
  )
}
