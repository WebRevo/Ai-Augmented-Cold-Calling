import { Routes, Route, Navigate } from 'react-router-dom'
import { LandingPage } from '@/pages/LandingPage'
import { StatesPage } from '@/pages/StatesPage'
import { SignupPage } from '@/pages/auth/SignupPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RequireAuth, RequireRole } from '@/auth/guards'
import { AppShell } from '@/components/AppShell'
import { CallerProfilePage } from '@/pages/caller/CallerProfilePage'
import { BrowseCampaignsPage } from '@/pages/caller/BrowseCampaignsPage'
import { CompanyProfilePage } from '@/pages/client/CompanyProfilePage'
import { ClientIndex } from '@/pages/client/ClientIndex'
import { NewCampaignPage } from '@/pages/client/NewCampaignPage'
import { MyCampaignsPage } from '@/pages/client/MyCampaignsPage'
import { ApplicantsPage } from '@/pages/client/ApplicantsPage'
import { CampaignCallsPage } from '@/pages/client/CampaignCallsPage'
import { CampaignAnalyticsPage } from '@/pages/client/CampaignAnalyticsPage'
import { LogACallPage } from '@/pages/caller/LogACallPage'
import { CallerAnalyticsPage } from '@/pages/caller/CallerAnalyticsPage'
import { ScriptGeneratorPage } from '@/pages/ScriptGeneratorPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage'
import { AdminCampaignsPage } from '@/pages/admin/AdminCampaignsPage'

/**
 * M1 routes: public marketing + auth, then the role-aware shell wrapping
 * per-role placeholder screens (real screens land in M2+).
 */
export default function App() {
  return (
    <Routes>
      {/* public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/states" element={<StatesPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* authenticated */}
      <Route element={<RequireAuth />}>
        {/* caller */}
        <Route element={<RequireRole role="caller" />}>
          <Route element={<AppShell />}>
            <Route path="/caller" element={<Navigate to="/caller/profile" replace />} />
            <Route path="/caller/profile" element={<CallerProfilePage />} />
            <Route path="/caller/browse" element={<BrowseCampaignsPage />} />
            <Route path="/caller/script" element={<ScriptGeneratorPage />} />
            <Route path="/caller/log" element={<LogACallPage />} />
            <Route path="/caller/analytics" element={<CallerAnalyticsPage />} />
          </Route>
        </Route>

        {/* client */}
        <Route element={<RequireRole role="client" />}>
          <Route element={<AppShell />}>
            <Route path="/client" element={<ClientIndex />} />
            <Route path="/client/campaigns" element={<MyCampaignsPage />} />
            <Route path="/client/new" element={<NewCampaignPage />} />
            <Route path="/client/applicants" element={<ApplicantsPage />} />
            <Route path="/client/calls" element={<CampaignCallsPage />} />
            <Route path="/client/analytics" element={<CampaignAnalyticsPage />} />
            <Route path="/client/company" element={<CompanyProfilePage />} />
            <Route path="/client/script" element={<ScriptGeneratorPage />} />
          </Route>
        </Route>

        {/* admin (dark shell) */}
        <Route element={<RequireRole role="admin" />}>
          <Route element={<AppShell />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/campaigns" element={<AdminCampaignsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
