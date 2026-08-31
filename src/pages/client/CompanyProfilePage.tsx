import { useEffect, useState } from 'react'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { useToast } from '@/components/ui'
import { LoadingScreen } from '@/auth/guards'
import { useClientProfile, useSaveClientProfile } from '@/features/profiles/api'
import { FieldLabel, ProfileHeader, ProfileInput, SavedFlag } from '@/features/profiles/ui'

const INDUSTRIES = ['SaaS & Software', 'Fintech', 'Fitness & Wellness', 'Logistics', 'Events', 'Other']
const SIZES = ['1–10', '11–50', '51–200', '200+']

const pill = (active: boolean) =>
  active
    ? { background: colors.ink, color: colors.canvas, border: `1.5px solid ${colors.ink}` }
    : { background: colors.canvas, color: colors.inkMuted, border: `1.5px solid ${colors.hairline}` }

function initialsFromCompany(name: string): string {
  const t = name.trim()
  if (!t) return '—'
  return t
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

export function CompanyProfilePage() {
  const { session } = useAuth()
  const userId = session!.user.id
  const { toast } = useToast()
  const { data, isLoading } = useClientProfile(userId)
  const save = useSaveClientProfile(userId)

  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('')
  const [site, setSite] = useState('')
  const [size, setSize] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!data) return
    setName(data.company_name ?? '')
    setIndustry(data.industry ?? '')
    setSite(data.website ?? '')
    setSize(data.company_size ?? '')
  }, [data])

  const dirty = () => setSaved(false)

  const onSave = async () => {
    try {
      await save.mutateAsync({
        company_name: name.trim() || null,
        industry: industry || null,
        website: site.trim() || null,
        company_size: size || null,
      })
      setSaved(true)
      toast('Company profile saved', 'save')
    } catch {
      toast('Couldn’t save your company — try again', 'suspend')
    }
  }

  if (isLoading) return <LoadingScreen />

  const nameDisp = name.trim() || 'Company name'
  const sizeDisp = size || '—'
  const siteDisp = site.trim() ? '↗' : '—'

  return (
    <div className="max-w-[1180px] mx-auto px-[clamp(18px,4vw,44px)] py-[clamp(28px,4vw,52px)]">
      <ProfileHeader title="Company profile" eyebrow="CLIENT · ONBOARDING" />

      <div className="grid gap-[clamp(24px,3vw,44px)]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
        {/* form */}
        <div style={{ animation: 'floatIn .55s ease both', animationDelay: '.05s' }}>
          <div className="font-mono text-[11px] tracking-[0.1em] text-signal mb-[18px]">EDIT DETAILS</div>

          <FieldLabel>Company name</FieldLabel>
          <ProfileInput
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              dirty()
            }}
            placeholder="Northwind Labs"
          />

          <FieldLabel className="!mt-4">Industry</FieldLabel>
          <select
            value={industry}
            onChange={(e) => {
              setIndustry(e.target.value)
              dirty()
            }}
            className="w-full font-body text-[15px] text-ink bg-surface border-hair border-ink rounded-control px-[13px] py-[11px] cursor-pointer outline-none focus:bg-white focus:shadow-focus-input transition-[box-shadow,background-color] duration-150"
          >
            <option value="">Select industry…</option>
            {INDUSTRIES.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>

          <FieldLabel className="!mt-4">Website</FieldLabel>
          <ProfileInput
            value={site}
            onChange={(e) => {
              setSite(e.target.value)
              dirty()
            }}
            placeholder="northwind.com"
          />

          <FieldLabel className="!mt-4">Company size</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setSize(s)
                  dirty()
                }}
                className="font-mono text-[12px] tracking-[0.03em] px-[13px] py-2 rounded-control cursor-pointer transition-all duration-150"
                style={pill(size === s)}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 mt-[26px]">
            <button
              onClick={onSave}
              disabled={save.isPending}
              className="font-body font-bold text-[15px] text-white bg-signal border-hair border-signal rounded-control px-6 py-3 cursor-pointer transition-[background-color,transform] duration-150 hover:bg-signal-press hover:border-signal-press hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70"
            >
              {save.isPending ? 'Saving…' : 'Save profile'}
            </button>
            <SavedFlag show={saved} />
          </div>
        </div>

        {/* live preview */}
        <div style={{ animation: 'floatIn .55s ease both', animationDelay: '.12s' }}>
          <div className="font-mono text-[11px] tracking-[0.1em] text-ink-faint mb-[18px]">
            LIVE PREVIEW · HOW CALLERS SEE YOU
          </div>
          <div className="border-hair border-ink bg-surface shadow-hard">
            <div className="p-6 border-b-[1.5px] border-ink flex gap-4 items-center">
              <span className="w-[56px] h-[56px] bg-ink text-canvas inline-flex items-center justify-center font-mono font-bold text-[18px] shrink-0">
                {initialsFromCompany(name)}
              </span>
              <div className="min-w-0">
                <div className="xw font-display font-extrabold text-[20px] uppercase tracking-[-0.01em]">{nameDisp}</div>
                <div className="text-[13px] text-ink-muted">
                  {industry ? (
                    industry
                  ) : (
                    <span className="italic" style={{ color: '#B0A996' }}>
                      Industry
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-[1px] bg-ink">
              <div className="flex-1 bg-canvas px-[18px] py-4 text-center">
                <div className="xw font-display font-black text-[20px]">{sizeDisp}</div>
                <div className="font-mono text-[10px] text-ink-faint mt-1">TEAM SIZE</div>
              </div>
              <div className="flex-1 bg-canvas px-[18px] py-4 text-center">
                <div className="xw font-display font-black text-[20px]" style={{ color: colors.signal }}>{siteDisp}</div>
                <div className="font-mono text-[10px] text-ink-faint mt-1">WEBSITE</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
