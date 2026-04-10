// DEFRA 2024 emission factors
// Source: https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2024
// These are seeded defaults — production values are stored in the emission_factors table
// and managed via the admin panel to allow annual updates without code deploys.

export const DEFRA_2024_FACTORS = {
  electricity: { value: 0.20705, unit: 'kWh', label: 'Electricity (grid average)' },
  gas:         { value: 0.18254, unit: 'kWh', label: 'Natural Gas' },
  water:       { value: 0.149,   unit: 'm3',  label: 'Water supply' },
  diesel:      { value: 2.51098, unit: 'L',   label: 'Diesel' },
  petrol:      { value: 2.31392, unit: 'L',   label: 'Petrol' },
} as const

// Gas unit conversion: cubic metres to kWh
// Varies by calorific value and meter type; 11.1 is the UK standard average
export const GAS_M3_TO_KWH = 11.1

// Free tier upload limit per calendar month
export const FREE_TIER_MONTHLY_LIMIT = 3

// Supported bill types for free tier (electricity only)
export const FREE_TIER_BILL_TYPES = ['electricity'] as const

// File upload limits
export const MAX_FILE_SIZE_MB = 10
export const ALLOWED_MIME_TYPES = ['application/pdf'] as const
