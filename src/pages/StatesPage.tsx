import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BrandMark,
  Button,
  Card,
  CampaignStatusBadge,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  LedgerGrid,
  SentimentBadge,
  SkeletonCard,
  SkeletonChart,
  SkeletonTable,
  StatusBadge,
  Table,
  TagInput,
  Td,
  Textarea,
  Tr,
  useToast,
} from '@/components/ui'

/**
 * Live specimen board for the shared primitives (Screen P / the Design System
 * reference). Not a product screen — a place to see and screenshot every
 * reusable part. The role-aware shell (Screen O) lands in M1.
 */
export function StatesPage() {
  const { toast } = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [skills, setSkills] = useState<string[]>(['Cold outreach', 'SaaS', 'Spanish'])

  const Label = ({ children }: { children: string }) => (
    <div className="font-mono text-[11px] tracking-[0.1em] text-signal mt-8 mb-[14px]">{children}</div>
  )

  return (
    <div className="min-h-screen bg-canvas px-[clamp(18px,4vw,44px)] py-[clamp(28px,4vw,56px)]">
      <div className="max-w-[1180px] mx-auto">
        {/* header */}
        <div className="flex justify-between items-center gap-4 mb-8">
          <BrandMark size={26} inset={9} wordSize={19} />
          <Link to="/" className="font-mono text-[12px] text-ink-muted hover:text-signal">
            ← Back to landing
          </Link>
        </div>

        <div className="flex justify-between items-baseline border-b-[1.5px] border-ink pb-3 mb-2 gap-4">
          <h1 className="xw font-display font-extrabold uppercase tracking-[-0.01em] m-0" style={{ fontSize: 'clamp(24px,3.5vw,40px)' }}>
            Shared states
          </h1>
          <span className="font-mono text-[12px] tracking-[0.08em] text-ink-faint">P / REUSABLE SET</span>
        </div>
        <p className="text-[14.5px] text-ink-muted max-w-[60ch] mt-0">
          The reusable primitives every screen is built from — rendered live from the same components the
          app uses.
        </p>

        {/* buttons */}
        <Label>BUTTONS</Label>
        <div className="flex flex-wrap gap-3 items-center">
          <Button>Log a call</Button>
          <Button variant="secondary">Generate script</Button>
          <Button variant="ghost">View campaign →</Button>
          <Button variant="danger">Suspend user</Button>
          <Button disabled>Disabled</Button>
        </div>

        {/* fields */}
        <Label>INPUTS · TAG INPUT</Label>
        <LedgerGrid style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
          <div className="bg-surface p-6 flex flex-col gap-4">
            <Field label="Contact name">
              <Input placeholder="Dana Reyes" />
            </Field>
            <Field label="Notes">
              <Textarea placeholder="What happened on the call…" rows={3} />
            </Field>
          </div>
          <div className="bg-surface p-6">
            <div className="font-mono text-[11px] tracking-[0.1em] text-ink-faint mb-[14px]">SKILLS / LANGUAGES</div>
            <TagInput value={skills} onChange={setSkills} placeholder="add skill…" />
          </div>
        </LedgerGrid>

        {/* badges */}
        <Label>STATUS · SENTIMENT</Label>
        <div className="flex flex-wrap gap-8">
          <div className="flex flex-wrap gap-[10px] items-center">
            <CampaignStatusBadge status="open" />
            <CampaignStatusBadge status="in_progress" />
            <CampaignStatusBadge status="closed" />
            <StatusBadge tone="grey" label="Draft" />
          </div>
          <div className="flex flex-wrap gap-[10px] items-center">
            <SentimentBadge label="positive" />
            <SentimentBadge label="neutral" />
            <SentimentBadge label="negative" />
          </div>
        </div>

        {/* table */}
        <Label>TABLE</Label>
        <Table columns={['Caller', 'Status', 'Sentiment', 'Joined']}>
          <Tr>
            <Td className="font-medium">Marcus O.</Td>
            <Td><CampaignStatusBadge status="open" /></Td>
            <Td><SentimentBadge label="positive" /></Td>
            <Td className="font-mono text-ink-muted">2026-05-02</Td>
          </Tr>
          <Tr>
            <Td className="font-medium">Priya A.</Td>
            <Td><CampaignStatusBadge status="in_progress" /></Td>
            <Td><SentimentBadge label="neutral" /></Td>
            <Td className="font-mono text-ink-muted">2026-05-14</Td>
          </Tr>
          <Tr dimmed>
            <Td className="font-medium">Jen L.</Td>
            <Td><CampaignStatusBadge status="closed" /></Td>
            <Td><SentimentBadge label="negative" /></Td>
            <Td className="font-mono text-ink-muted">2026-04-21</Td>
          </Tr>
        </Table>

        {/* skeletons */}
        <Label>LOADING SKELETONS</Label>
        <LedgerGrid style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
          <SkeletonCard />
          <SkeletonTable />
          <SkeletonChart />
        </LedgerGrid>

        {/* empty + error */}
        <Label>EMPTY &amp; ERROR STATES</Label>
        <LedgerGrid style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
          <EmptyState
            title="No calls yet"
            description="Log your first call and CallAug reads the sentiment and next step for you."
            action={<Button size="sm">Log a call</Button>}
          />
          <ErrorState
            title="Couldn't load your calls"
            description="The connection dropped before your calls finished loading. Your data is safe — try again."
            action={
              <Button size="sm" variant="secondary" onClick={() => toast('Retrying — loading your calls…', 'accept')}>
                ↻ Try again
              </Button>
            }
          />
        </LedgerGrid>

        {/* toasts + confirm */}
        <Label>TOASTS &amp; CONFIRMATIONS</Label>
        <Card className="p-6 flex flex-wrap gap-3 items-center">
          <span className="font-mono text-[12px] text-ink-faint mr-[6px]">FIRE:</span>
          <button
            onClick={() => toast('Profile saved', 'save')}
            className="font-body font-bold text-[14px] text-white bg-positive border-hair border-positive rounded-control px-[18px] py-[10px] cursor-pointer hover:brightness-95"
          >
            Saved
          </button>
          <Button size="sm" variant="secondary" onClick={() => toast('Applicant accepted — they’ve been notified', 'accept')}>
            Applicant accepted
          </Button>
          <Button size="sm" variant="danger" onClick={() => toast('User suspended', 'suspend')}>
            User suspended
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setConfirmOpen(true)}>
            Confirmation dialog
          </Button>
        </Card>

        <ConfirmDialog
          open={confirmOpen}
          title="Close this campaign?"
          body="Callers can no longer apply, but all logged calls and analytics stay available. You can reopen it anytime."
          confirmLabel="Close campaign"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false)
            toast('Campaign closed', 'suspend')
          }}
        />

        <div className="h-16" />
      </div>
    </div>
  )
}
