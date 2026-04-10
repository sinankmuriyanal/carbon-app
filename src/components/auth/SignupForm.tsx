'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { signUp } from '@/app/auth/actions'

const INDUSTRIES = [
  'Retail', 'Manufacturing', 'Construction', 'Hospitality & Food',
  'Professional Services', 'Healthcare', 'Education', 'Transport & Logistics',
  'Technology', 'Finance', 'Other',
]

export function SignupForm() {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [industry, setIndustry] = useState('')
  const [companySize, setCompanySize] = useState('')

  async function handleSubmit(formData: FormData) {
    setError(null)
    formData.set('industry', industry)
    formData.set('company_size', companySize)
    startTransition(async () => {
      const result = await signUp(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="company_name">Company name</Label>
        <Input id="company_name" name="company_name" placeholder="Acme Ltd" required />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Industry</Label>
          <Select onValueChange={setIndustry} required>
            <SelectTrigger>
              <SelectValue placeholder="Select…" />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((i) => (
                <SelectItem key={i} value={i}>{i}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Company size</Label>
          <Select onValueChange={setCompanySize} required>
            <SelectTrigger>
              <SelectValue placeholder="Select…" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="micro">Micro (&lt;10)</SelectItem>
              <SelectItem value="small">Small (10–49)</SelectItem>
              <SelectItem value="medium">Medium (50–249)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Work email</Label>
        <Input id="email" name="email" type="email" placeholder="you@company.com" required autoComplete="email" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
        <p className="text-xs text-muted-foreground">Minimum 8 characters</p>
      </div>

      {error && (
        <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">{error}</p>
      )}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? 'Creating account…' : 'Create account'}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        By signing up you agree to our{' '}
        <a href="/terms" className="underline">Terms</a>{' '}and{' '}
        <a href="/privacy" className="underline">Privacy Policy</a>.
      </p>
    </form>
  )
}
