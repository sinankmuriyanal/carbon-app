import { BillType, UsageUnit } from '@/types'
import { DEFRA_2024_FACTORS, GAS_M3_TO_KWH } from '@/constants/emission-factors'

export interface CalculationInput {
  billType: BillType
  usageValue: number
  usageUnit: UsageUnit
  emissionFactor?: number // override — fetched from DB for historical accuracy
}

export interface CalculationResult {
  usageKwh: number | null   // normalised to kWh where applicable
  usageValue: number
  usageUnit: UsageUnit
  emissionFactor: number
  co2Kg: number
  equivalentMilesDriven: number // plain-English equivalent
}

// Average UK car emits ~0.17085 kgCO2e per km (DEFRA 2024), ~0.27495 per mile
const KG_CO2_PER_MILE_UK_CAR = 0.27495

export function calculate(input: CalculationInput): CalculationResult {
  const { billType, usageUnit, emissionFactor } = input
  let { usageValue } = input

  // Normalise gas m³ → kWh before applying factor
  let usageKwh: number | null = null
  if (billType === 'gas' && usageUnit === 'm3') {
    usageKwh = usageValue * GAS_M3_TO_KWH
    usageValue = usageKwh
  } else if (billType === 'electricity' || billType === 'gas') {
    usageKwh = usageValue
  }

  const factor =
    emissionFactor ??
    DEFRA_2024_FACTORS[billType === 'fuel' ? 'diesel' : billType]?.value ??
    0

  const co2Kg = usageValue * factor
  const equivalentMilesDriven = Math.round(co2Kg / KG_CO2_PER_MILE_UK_CAR)

  return {
    usageKwh,
    usageValue: input.usageValue,
    usageUnit,
    emissionFactor: factor,
    co2Kg: Math.round(co2Kg * 1000) / 1000,
    equivalentMilesDriven,
  }
}
