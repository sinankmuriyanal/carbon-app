export type SubscriptionTier = 'free' | 'starter' | 'business'
export type UserRole = 'admin' | 'user'
export type BillType = 'electricity' | 'gas' | 'water' | 'fuel'
export type DocumentStatus = 'pending' | 'processing' | 'done' | 'error'
export type SubscriptionStatus = 'active' | 'canceled' | 'past_due' | 'trialing'
export type UsageUnit = 'kWh' | 'm3' | 'L'

export interface Profile {
  id: string
  company_name: string | null
  company_size: 'micro' | 'small' | 'medium' | null
  industry: string | null
  role: UserRole
  subscription_tier: SubscriptionTier
  stripe_customer_id: string | null
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  user_id: string
  stripe_subscription_id: string | null
  stripe_price_id: string | null
  tier: SubscriptionTier
  status: SubscriptionStatus
  current_period_start: string | null
  current_period_end: string | null
  created_at: string
}

export interface Document {
  id: string
  user_id: string
  file_name: string
  file_path: string
  file_size: number | null
  bill_type: BillType
  supplier: string | null
  bill_date: string | null
  status: DocumentStatus
  ocr_raw: Record<string, unknown> | null
  created_at: string
}

export interface Calculation {
  id: string
  document_id: string
  user_id: string
  bill_type: BillType
  usage_value: number | null
  usage_unit: UsageUnit | null
  cost_gbp: number | null
  emission_factor: number | null
  co2_kg: number | null
  period_start: string | null
  period_end: string | null
  notes: string | null
  created_at: string
}

export interface EmissionFactor {
  id: string
  fuel_type: string
  factor_value: number
  unit: string
  source: string | null
  valid_from: string | null
  valid_to: string | null
  is_active: boolean
  updated_by: string | null
  created_at: string
}

export interface Report {
  id: string
  user_id: string
  title: string | null
  period_start: string | null
  period_end: string | null
  total_co2_kg: number | null
  file_path: string | null
  created_at: string
}
