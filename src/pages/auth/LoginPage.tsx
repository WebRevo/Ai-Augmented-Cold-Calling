import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { roleHome } from '@/lib/roles'
import { AuthScaffold, AuthLabel } from './AuthScaffold'

const inputBase =
  'w-full text-[15px] text-ink bg-canvas rounded-control px-[14px] py-3 outline-none ' +
  'transition-[box-shadow,background-color] duration-150 focus:bg-white focus:shadow-focus-input ' +
  'placeholder:text-ink-faint'

export function LoginPage() {
  const { signIn, session, profile } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [pwd, setPwd] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (session && profile) navigate(roleHome[profile.role], { replace: true })
  }, [session, profile, navigate])

  const submit = async () => {
    setError(null)
    if (!email.trim() || !pwd) {
      setError('Enter your email and password.')
      return
    }
    setSubmitting(true)
    const { error: err } = await signIn(email.trim(), pwd)
    setSubmitting(false)
    if (err) setError(/invalid/i.test(err) ? 'That email and password don’t match.' : err)
    // success → the effect above redirects once the profile loads
  }

  const showError = !!error

  return (
    <AuthScaffold>
      <h1 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0 mb-[6px] leading-none" style={{ fontSize: 'clamp(26px,4vw,34px)' }}>
        Welcome back
      </h1>
      <p className="m-0 mb-6 text-[14.5px] text-ink-muted leading-[1.5]">
        Log in to pick up where you left off.
      </p>

      <AuthLabel>Email</AuthLabel>
      <input
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          setError(null)
        }}
        placeholder="you@work.com"
        className={inputBase}
        style={{ border: `1.5px solid ${showError ? colors.negative : colors.ink}` }}
      />

      <AuthLabel className="!mt-[18px]">Password</AuthLabel>
      <input
        type="password"
        value={pwd}
        onChange={(e) => {
          setPwd(e.target.value)
          setError(null)
        }}
        placeholder="Your password"
        className={inputBase}
        style={{ border: `1.5px solid ${showError ? colors.negative : colors.ink}` }}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
      />

      {showError && (
        <div
          className="flex gap-[9px] items-start bg-negative-tint border border-negative px-3 py-[10px] mt-2"
          style={{ animation: 'floatIn .3s ease both' }}
        >
          <span className="text-negative font-mono shrink-0">!</span>
          <span className="text-[12.5px] leading-[1.45]" style={{ color: '#8A1E2E' }}>
            {error}
          </span>
        </div>
      )}

      <button
        onClick={submit}
        disabled={submitting}
        className="w-full mt-6 font-body font-bold text-[16px] text-white bg-signal border-hair border-signal rounded-control py-[14px] cursor-pointer transition-[background-color,transform] duration-150 hover:bg-signal-press hover:border-signal-press hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:hover:translate-y-0"
      >
        {submitting ? 'Logging in…' : 'Log in'}
      </button>

      <div className="text-center mt-[18px] text-[13.5px] text-ink-muted">
        Need an account?{' '}
        <Link to="/signup" className="font-semibold">
          Sign up
        </Link>
      </div>
    </AuthScaffold>
  )
}
