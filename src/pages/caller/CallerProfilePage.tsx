import { useEffect, useState } from 'react'
import { colors } from '@/lib/tokens'
import { useAuth } from '@/auth/AuthProvider'
import { initialsFrom } from '@/lib/roles'
import { TagInput, useToast } from '@/components/ui'
import { LoadingScreen } from '@/auth/guards'
import { useCallerProfile, useSaveCallerProfile } from '@/features/profiles/api'
import { FieldLabel, ProfileHeader, ProfileInput, SavedFlag } from '@/features/profiles/ui'

type Avail = 'full' | 'part'

const seg = (active: boolean) =>
  active
    ? { background: colors.ink, color: colors.canvas }
    : { background: 'transparent', color: colors.inkMuted }

export function CallerProfilePage() {
  const { session, profile } = useAuth()
  const userId = session!.user.id
  const { toast } = useToast()
  const { data, isLoading } = useCallerProfile(userId)
  const save = useSaveCallerProfile(userId)

  const [headline, setHeadline] = useState('')
  const [years, setYears] = useState('')
  const [rate, setRate] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [langs, setLangs] = useState<string[]>([])
  const [avail, setAvail] = useState<Avail>('full')
  const [saved, setSaved] = useState(false)

  // Hydrate the form once the row loads.
  useEffect(() => {
    if (!data) return
    setHeadline(data.headline ?? '')
    setYears(data.years_experience != null ? String(data.years_experience) : '')
    setRate(data.hourly_rate != null ? String(data.hourly_rate) : '')
    setSkills(data.skills ?? [])
    setLangs(data.languages ?? [])
    setAvail(data.availability === 'part-time' ? 'part' : 'full')
  }, [data])

  const dirty = () => setSaved(false)

  const onSave = async () => {
    try {
      await save.mutateAsync({
        headline: headline.trim() || null,
        years_experience: years.trim() ? parseInt(years, 10) || null : null,
        hourly_rate: rate.trim() ? parseFloat(rate) || null : null,
        skills,
        languages: langs,
        availability: avail === 'full' ? 'full-time' : 'part-time',
      })
      setSaved(true)
      toast('Profile saved', 'save')
    } catch {
      toast('Couldn’t save your profile — try again', 'suspend')
    }
  }

  if (isLoading) return <LoadingScreen />

  const name = profile?.full_name?.trim() || 'Your name'
  const initials = initialsFrom(profile?.full_name, session?.user.email ?? undefined)
  const yearsDisp = years.trim() ? years : '—'
  const rateDisp = rate.trim() ? `£${rate}` : '—'
  const availDisp = avail === 'full' ? 'F/T' : 'P/T'

  return (
    <div className="max-w-[1180px] mx-auto px-[clamp(18px,4vw,44px)] py-[clamp(28px,4vw,52px)]">
      <ProfileHeader title="Your profile" eyebrow="CALLER · ONBOARDING" />

      <div className="grid gap-[clamp(24px,3vw,44px)]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
        {/* form */}
        <div style={{ animation: 'floatIn .55s ease both', animationDelay: '.05s' }}>
          <div className="font-mono text-[11px] tracking-[0.1em] text-signal mb-[18px]">EDIT DETAILS</div>

          <FieldLabel>Headline</FieldLabel>
          <ProfileInput
            value={headline}
            onChange={(e) => {
              setHeadline(e.target.value)
              dirty()
            }}
            placeholder="B2B SaaS closer, 5 yrs"
          />

          <div className="grid grid-cols-2 gap-[14px] mt-4">
            <div>
              <FieldLabel>Years experience</FieldLabel>
              <ProfileInput
                value={years}
                onChange={(e) => {
                  setYears(e.target.value.replace(/[^\d]/g, ''))
                  dirty()
                }}
                inputMode="numeric"
                placeholder="5"
              />
            </div>
            <div>
              <FieldLabel>Hourly rate (£)</FieldLabel>
              <ProfileInput
                value={rate}
                onChange={(e) => {
                  setRate(e.target.value.replace(/[^\d.]/g, ''))
                  dirty()
                }}
                inputMode="numeric"
                placeholder="45"
              />
            </div>
          </div>

          <FieldLabel className="!mt-4" hint="type and press Enter">
            Skills
          </FieldLabel>
          <TagInput
            value={skills}
            onChange={(next) => {
              setSkills(next)
              dirty()
            }}
            uppercase={false}
            surface
            placeholder="add skill…"
          />

          <FieldLabel className="!mt-4">Languages</FieldLabel>
          <TagInput
            value={langs}
            onChange={(next) => {
              setLangs(next)
              dirty()
            }}
            uppercase={false}
            surface
            placeholder="add language…"
          />

          <FieldLabel className="!mt-4">Availability</FieldLabel>
          <div className="inline-flex border-hair border-ink rounded-control overflow-hidden">
            {(['full', 'part'] as const).map((v) => (
              <button
                key={v}
                onClick={() => {
                  setAvail(v)
                  dirty()
                }}
                className="font-mono text-[12px] font-medium tracking-[0.04em] px-[15px] py-[9px] border-0 cursor-pointer transition-[background-color,color] duration-150 whitespace-nowrap"
                style={seg(avail === v)}
              >
                {v === 'full' ? 'FULL-TIME' : 'PART-TIME'}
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
            LIVE PREVIEW · HOW CLIENTS SEE YOU
          </div>
          <div className="border-hair border-ink bg-surface shadow-hard">
            {/* header */}
            <div className="px-6 py-[22px] border-b-[1.5px] border-ink flex gap-4 items-center">
              <span className="w-[52px] h-[52px] bg-signal text-white inline-flex items-center justify-center font-mono font-bold text-[18px] shrink-0">
                {initials}
              </span>
              <div className="min-w-0">
                <div className="font-bold text-[16px]">{name}</div>
                <div className="text-[14px] text-ink-muted leading-[1.35]">
                  {headline.trim() ? (
                    headline
                  ) : (
                    <span className="italic" style={{ color: '#B0A996' }}>
                      Add a headline…
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* stats */}
            <div className="flex gap-[1px] bg-ink border-b-[1.5px] border-ink">
              {[
                { v: yearsDisp, l: 'YEARS', c: colors.ink },
                { v: rateDisp, l: 'PER HOUR', c: colors.signal },
                { v: availDisp, l: 'AVAILABILITY', c: colors.ink },
              ].map((s) => (
                <div key={s.l} className="flex-1 bg-canvas px-[18px] py-4 text-center">
                  <div className="xw font-display font-black text-[24px]" style={{ color: s.c }}>{s.v}</div>
                  <div className="font-mono text-[10px] text-ink-faint mt-1">{s.l}</div>
                </div>
              ))}
            </div>

            {/* skills / languages */}
            <div className="px-6 py-5">
              <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-[10px]">SKILLS</div>
              <div className="flex flex-wrap gap-[7px] mb-[18px]">
                {skills.length ? (
                  skills.map((s) => (
                    <span key={s} className="font-mono text-[12px] text-ink border border-ink px-[9px] py-1">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-[13px] italic" style={{ color: '#B0A996' }}>
                    Your skills will show here
                  </span>
                )}
              </div>
              <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint mb-[10px]">LANGUAGES</div>
              <div className="flex flex-wrap gap-[7px]">
                {langs.length ? (
                  langs.map((l) => (
                    <span key={l} className="font-mono text-[12px] text-ink border border-ink px-[9px] py-1">
                      {l}
                    </span>
                  ))
                ) : (
                  <span className="text-[13px] italic" style={{ color: '#B0A996' }}>
                    Languages you speak
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
