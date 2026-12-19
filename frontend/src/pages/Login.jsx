
import { useState } from 'react'
import { login } from '../services/api'
import NorthpeakLogo from '../assets/northpeak-logo.svg'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6FA] px-4 py-10">

      <div className="w-full max-w-md">

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-[0_12px_40px_rgba(23,35,59,0.07)] sm:p-9"
        >

          {/* Brand */}
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F4F6FA]">
              <img
                src={NorthpeakLogo}
                alt="Northpeak Living logo"
                className="h-12 w-12 object-contain"
              />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#17233B]">
                Northpeak Living
              </h1>
              <p className="text-xs font-medium tracking-wide text-slate-500">
                SUPPORT DASHBOARD
              </p>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-[#17233B]">
              Welcome back
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Sign in to manage your customer support operations.
            </p>
          </div>

          {/* Email */}
          <div className="mb-5">
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@example.com"
              autoComplete="username"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-[#17233B] outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-[#17233B] focus:ring-2 focus:ring-[#17233B]/10"
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-[#17233B] outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-[#17233B] focus:ring-2 focus:ring-[#17233B]/10"
            />
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-lg bg-[#17233B] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#243653] focus:outline-none focus:ring-2 focus:ring-[#17233B] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          <p className="mt-5 text-center text-xs text-slate-400">
            Authorised personnel only
          </p>

        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Northpeak Living. All rights reserved.
        </p>

      </div>
    </div>
  )
}
