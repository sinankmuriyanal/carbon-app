import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-03-25.dahlia',
})

export const STRIPE_PRICES = {
  starter:  process.env.STRIPE_PRICE_STARTER!,
  business: process.env.STRIPE_PRICE_BUSINESS!,
} as const
