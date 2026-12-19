
import { useEffect, useState } from 'react'
import {
  UserRound,
  Mail,
  ShieldCheck,
  ShieldAlert,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Settings2,
} from 'lucide-react'

import { supabase } from '../lib/supabase'
import {
  getAdminSettings,
  updatePrivacySettings,
} from '../services/api'

export default function AdminAccount() {
  const [email, setEmail] = useState('')
  const [hideCustomerEmails, setHideCustomerEmails] = useState(true)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadAccount() {
      try {
        const [{ data, error: userError }, settings] = await Promise.all([
          supabase.auth.getUser(),
          getAdminSettings(),
        ])

        if (userError) throw userError
        if (ignore) return

        setEmail(data.user?.email ?? '')
        setHideCustomerEmails(settings.hide_customer_emails)
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Could not load account settings.')
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadAccount()

    return () => {
      ignore = true
    }
  }, [])

  async function handlePrivacyChange(event) {
    const nextValue = event.target.checked

    if (
      !nextValue &&
      !window.confirm(
        'Disabling privacy protection will expose customer email addresses in the dashboard. Continue?'
      )
    ) {
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const result = await updatePrivacySettings(nextValue)

      setHideCustomerEmails(result.hide_customer_emails)
      setSuccess(
        result.hide_customer_emails
          ? 'Customer email protection enabled.'
          : 'Customer email protection disabled.'
      )
    } catch (err) {
      setError(err.message || 'Could not update privacy settings.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={18} className="animate-spin" />
        Loading account settings...
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-7">

      {/* Page heading */}
      <div>
        <div className="flex items-center gap-2">
          <UserRound size={21} className="text-[#17233B]" />

          <h2 className="text-2xl font-bold tracking-tight text-[#17233B]">
            Admin Account
          </h2>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Manage your administrator account and application privacy settings.
        </p>
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {/* Account information */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2.5">
              <UserRound size={19} className="text-[#17233B]" />
            </div>

            <div>
              <h3 className="font-bold text-[#17233B]">
                Account information
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Your authenticated administrator account.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-slate-50 p-4">

            <div className="flex min-w-0 items-center gap-3">
              <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                <Mail size={18} className="text-slate-500" />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  Signed-in email
                </p>

                <p className="mt-1 truncate text-sm font-semibold text-[#17233B]">
                  {email || 'Unavailable'}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={13} />
              Administrator
            </span>
          </div>
        </div>
      </section>

      {/* Privacy settings */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2.5">
              <ShieldCheck size={19} className="text-[#17233B]" />
            </div>

            <div>
              <h3 className="font-bold text-[#17233B]">
                Privacy and data protection
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Control how customer email addresses appear in the dashboard.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">

          <div className="flex flex-wrap items-start justify-between gap-5">

            <div className="flex items-start gap-3">
              <div className={`rounded-lg p-2.5 ${
                hideCustomerEmails
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}>
                {hideCustomerEmails ? (
                  <LockKeyhole size={20} />
                ) : (
                  <ShieldAlert size={20} />
                )}
              </div>

              <div>
                <p className="font-semibold text-[#17233B]">
                  Customer email protection
                </p>

                <p className="mt-1 max-w-lg text-sm leading-6 text-slate-500">
                  {hideCustomerEmails
                    ? 'Customer email addresses are replaced with generic labels in dashboard API responses.'
                    : 'Customer email addresses are visible to the authenticated administrator in dashboard API responses.'}
                </p>

                <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                  hideCustomerEmails
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border border-amber-200 bg-amber-50 text-amber-700'
                }`}>
                  {hideCustomerEmails ? 'Protection enabled' : 'Protection disabled'}
                </span>
              </div>
            </div>

            {/* Privacy toggle */}
            <label className="inline-flex cursor-pointer items-center gap-3">
              <span className="text-xs font-medium text-slate-500">
                {saving ? 'Saving...' : hideCustomerEmails ? 'On' : 'Off'}
              </span>

              <input
                type="checkbox"
                checked={hideCustomerEmails}
                onChange={handlePrivacyChange}
                disabled={saving}
                aria-label="Enable customer email protection"
                className="peer sr-only"
              />

              <span className="relative h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-[#17233B] peer-focus-visible:ring-2 peer-focus-visible:ring-[#17233B] peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
            </label>

          </div>

          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs leading-5 text-slate-600">
              <strong>Note:</strong> This setting controls email visibility in dashboard API responses. Original email addresses remain stored in Supabase for backend email processing.
            </p>
          </div>

        </div>
      </section>

      {/* Application information */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2.5">
              <Settings2 size={19} className="text-[#17233B]" />
            </div>

            <div>
              <h3 className="font-bold text-[#17233B]">
                Application information
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Current workspace details.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <p className="text-xs text-slate-500">Application</p>
            <p className="mt-1 text-sm font-semibold text-[#17233B]">
              AI Customer Support
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Organisation</p>
            <p className="mt-1 text-sm font-semibold text-[#17233B]">
              Northpeak Living
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Version</p>
            <p className="mt-1 text-sm font-semibold text-[#17233B]">
              1.0
            </p>
          </div>
        </div>
      </section>

    </div>
  )
}
