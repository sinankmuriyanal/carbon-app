import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-4">Carbon App</h1>
      <p className="text-lg text-gray-600 mb-8 text-center max-w-xl">
        Track, calculate, and report your business carbon emissions from utility bills. Built for UK SMBs.
      </p>
      <div className="flex gap-4">
        <Link href="/auth/signup" className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700">
          Get Started Free
        </Link>
        <Link href="/pricing" className="border border-gray-300 px-6 py-3 rounded-lg font-medium hover:bg-gray-50">
          View Pricing
        </Link>
      </div>
    </main>
  )
}
