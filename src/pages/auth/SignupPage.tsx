import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { roleHome } from '@/lib/roles'
import { AuthScaffold, AuthLabel, RoleCard } from './AuthScaffold'

const inputBase =
  'w-full text-[15px] text-ink bg-canvas rounded-control px-[14px] py-3 outline-none ' +
  'transition-[box-shadow,background-color] duration-150 focus:bg-white focus:shadow-focus-input ' +
  'placeholder:text-ink-faint'

export function SignupPage() {
  const { signUp, session, profile } = useAuth()
  const navigate = useNavigate()

  const [role, setRole] = useState<'caller' | 'client'>('caller')
  const [email, setEmail] = useState('')
  const [pwd, setPwd] = useState('')
  const [emailInUse, setEmailInUse] = useState(false)
  const [otherError, setOtherError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmSent, setConfirmSent] = useState(false)
  const [previewError, setPreviewError] = useState(false)

  // Already signed in (or just signed up with confirmation off) → go to app.
  useEffect(() => {
    if (session && profile) navigate(roleHome[profile.role], { replace: true })
  }, [session, profile, navigate])

  const showError = emailInUse || previewError

  const submit = async () => {
    setOtherError(null)
    setEmailInUse(false)
    setPreviewError(false)
    if (!email.trim() || pwd.length < 8) {
      setOtherError('Enter an email and a password of at least 8 characters.')
      return
    }
    setSubmitting(true)
    const { error, needsConfirmation } = await signUp({ email: email.trim(), password: pwd, role })
    setSubmitting(false)
    if (error) {
      if (/already|registered|exists/i.test(error)) setEmailInUse(true)
      else setOtherError(error)
      return
    }
    if (needsConfirmation) setConfirmSent(true)
    // otherwise the effect above redirects once the session + profile land
  }

  if (confirmSent) {
    return (
      <AuthScaffold>
        <h1 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0 mb-[6px] leading-none" style={{ fontSize: 'clamp(26px,4vw,34px)' }}>
          Check your email
        </h1>
        <p className="m-0 text-[14.5px] text-ink-muted leading-[1.5]">
          We sent a confirmation link to <strong className="text-ink">{email}</strong>. Confirm it, then log
          in to finish setting up your {role} account.
        </p>
        <div className="mt-6 text-[13.5px] text-ink-muted">
          <Link to="/login" className="font-semibold">
            Back to log in
          </Link>
        </div>
      </AuthScaffold>
    )
  }

  return (
    <AuthScaffold>
      <h1 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0 mb-[6px] leading-none" style={{ fontSize: 'clamp(26px,4vw,34px)' }}>
        Create your account
      </h1>
      <p className="m-0 mb-6 text-[14.5px] text-ink-muted leading-[1.5]">
        Free to join. No card. You can switch this later.
      </p>

      <div className="font-mono text-[11px] tracking-[0.1em] text-ink-faint mb-[10px]">I’M SIGNING UP AS</div>
      <div className="grid grid-cols-2 gap-[10px] mb-[22px]">
        <RoleCard active={role === 'caller'} title="Caller" subtitle="I make the calls" onClick={() => setRole('caller')} />
        <RoleCard active={role === 'client'} title="Client" subtitle="I post campaigns" onClick={() => setRole('client')} />
      </div>

      <AuthLabel>Email</AuthLabel>
      <input
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          setEmailInUse(false)
        }}
        placeholder="you@work.com"
        className={inputBase}
        style={{ border: `1.5px solid ${showError ? colors.negative : colors.ink}` }}
      />
      {showError && (
        <div
          className="flex gap-[9px] items-start bg-negative-tint border border-negative px-3 py-[10px] mt-2"
          style={{ animation: 'floatIn .3s ease both' }}
        >
          <span className="text-negative font-mono shrink-0">!</span>
          <span className="text-[12.5px] leading-[1.45]" style={{ color: '#8A1E2E' }}>
            That email’s already in use.{' '}
            <Link to="/login" className="font-semibold cursor-pointer">
              Log in instead
            </Link>{' '}
            or use another address.
          </span>
        </div>
      )}

      <AuthLabel className="!mt-[18px]">Password</AuthLabel>
      <input
        type="password"
        value={pwd}
        onChange={(e) => setPwd(e.target.value)}
        placeholder="At least 8 characters"
        className={inputBase}
        style={{ border: `1.5px solid ${colors.ink}` }}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
      />

      {otherError && <div className="text-[12.5px] text-negative mt-2">{otherError}</div>}

      <button
        onClick={submit}
        disabled={submitting}
        className="w-full mt-6 font-body font-bold text-[16px] text-white bg-signal border-hair border-signal rounded-control py-[14px] cursor-pointer transition-[background-color,transform] duration-150 hover:bg-signal-press hover:border-signal-press hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:hover:translate-y-0"
      >
        {submitting ? 'Creating…' : 'Create account'}
      </button>

      <div className="text-center mt-[18px] text-[13.5px] text-ink-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold">
          Log in
        </Link>
      </div>

      <div className="text-center mt-[18px]">
        <button
          onClick={() => setPreviewError((v) => !v)}
          className="font-mono text-[11px] tracking-[0.06em] text-ink-faint bg-transparent border-0 cursor-pointer hover:text-signal"
        >
          ◦ PREVIEW ERROR STATE
        </button>
      </div>
    </AuthScaffold>
  )
}
