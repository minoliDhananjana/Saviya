import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Spinner from "../components/ui/Spinner.jsx";

import LoginPage                from "../pages/auth/LoginPage.jsx";
import AdminLoginPage           from "../pages/auth/AdminLoginPage.jsx";
import ForgotPasswordPage       from "../pages/auth/ForgotPasswordPage.jsx";
import ResetPasswordPage        from "../pages/auth/ResetPasswordPage.jsx";
import RegistrationPendingPage  from "../pages/auth/RegistrationPendingPage.jsx";
import DonorDashboard  from "../pages/donor/DonorDashboard.jsx";
import BrowseCampaigns from "../pages/donor/BrowseCampaigns.jsx";
import CampaignDetail  from "../pages/donor/CampaignDetail.jsx";
import MyDonations     from "../pages/donor/MyDonations.jsx";
import DonorProfile    from "../pages/donor/DonorProfile.jsx";
import OrgDashboard       from "../pages/org/OrgDashboard.jsx";
import MyCampaigns        from "../pages/org/MyCampaigns.jsx";
import CreateCampaign     from "../pages/org/CreateCampaign.jsx";
import ShortageReports    from "../pages/org/ShortageReports.jsx";
import ReliefCentres      from "../pages/org/ReliefCentres.jsx";
import OrgVolunteers      from "../pages/org/OrgVolunteers.jsx";
import IncomingDonations  from "../pages/org/IncomingDonations.jsx";
import UpdatesPhotos      from "../pages/org/UpdatesPhotos.jsx";
import VolDashboard   from "../pages/volunteer/VolDashboard.jsx";
import VolTasks      from "../pages/volunteer/VolTasks.jsx";
import VolSchedule   from "../pages/volunteer/VolSchedule.jsx";
import VolProfile    from "../pages/volunteer/VolProfile.jsx";
import AdminDashboard    from "../pages/admin/AdminDashboard.jsx";
import VerifyOrgs        from "../pages/admin/VerifyOrgs.jsx";
import ApproveCampaigns  from "../pages/admin/ApproveCampaigns.jsx";
import FraudAlerts       from "../pages/admin/FraudAlerts.jsx";
import ManageUsers       from "../pages/admin/ManageUsers.jsx";
import DisasterMap       from "../pages/admin/DisasterMap.jsx";
import Reports           from "../pages/admin/Reports.jsx";

const LandingPage         = lazy(() => import("../pages/LandingPage.jsx"));
const CampaignsPage       = lazy(() => import("../pages/CampaignsPage.jsx"));
const CampaignDetailPage  = lazy(() => import("../pages/CampaignDetailPage.jsx"));
const HowItWorksPage      = lazy(() => import("../pages/HowItWorksPage.jsx"));
const AboutPage           = lazy(() => import("../pages/AboutPage.jsx"));

const ROLE_HOME = {
  donor:        "/app/donor/dashboard",
  organisation: "/app/org/dashboard",
  volunteer:    "/app/vol/dashboard",
  admin:        "/app/admin/dashboard",
};

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-page"><Spinner size="lg" /></div>;
  if (user) return <Navigate to={ROLE_HOME[user.role] || "/"} replace />;
  return children;
}

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-page">
    <Spinner size="lg" />
  </div>
);

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/campaigns" element={<CampaignsPage />} />
        <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/forgot-password"       element={<ForgotPasswordPage />} />
        <Route path="/reset-password"        element={<ResetPasswordPage />} />
        <Route path="/registration-pending"  element={<RegistrationPendingPage />} />
        <Route path="/Admin" element={<AdminLoginPage />} />

        {/* Donor portal */}
        <Route path="/app/donor/dashboard"  element={<ProtectedRoute allowedRoles={["donor"]}><DonorDashboard  /></ProtectedRoute>} />
        <Route path="/app/donor/campaigns"  element={<ProtectedRoute allowedRoles={["donor"]}><BrowseCampaigns /></ProtectedRoute>} />
        <Route path="/app/donor/campaign/:id" element={<ProtectedRoute allowedRoles={["donor"]}><CampaignDetail /></ProtectedRoute>} />
        <Route path="/app/donor/donations"  element={<ProtectedRoute allowedRoles={["donor"]}><MyDonations    /></ProtectedRoute>} />
        <Route path="/app/donor/profile"    element={<ProtectedRoute allowedRoles={["donor"]}><DonorProfile   /></ProtectedRoute>} />

        {/* Organisation portal */}
        <Route path="/app/org/dashboard"   element={<ProtectedRoute allowedRoles={["organisation"]}><OrgDashboard      /></ProtectedRoute>} />
        <Route path="/app/org/campaigns"   element={<ProtectedRoute allowedRoles={["organisation"]}><MyCampaigns       /></ProtectedRoute>} />
        <Route path="/app/org/create"      element={<ProtectedRoute allowedRoles={["organisation"]}><CreateCampaign    /></ProtectedRoute>} />
        <Route path="/app/org/shortage"    element={<ProtectedRoute allowedRoles={["organisation"]}><ShortageReports   /></ProtectedRoute>} />
        <Route path="/app/org/centers"     element={<ProtectedRoute allowedRoles={["organisation"]}><ReliefCentres     /></ProtectedRoute>} />
        <Route path="/app/org/volunteers"  element={<ProtectedRoute allowedRoles={["organisation"]}><OrgVolunteers     /></ProtectedRoute>} />
        <Route path="/app/org/donations"   element={<ProtectedRoute allowedRoles={["organisation"]}><IncomingDonations /></ProtectedRoute>} />
        <Route path="/app/org/updates"     element={<ProtectedRoute allowedRoles={["organisation"]}><UpdatesPhotos     /></ProtectedRoute>} />

        {/* Volunteer portal */}
        <Route path="/app/vol/dashboard" element={<ProtectedRoute allowedRoles={["volunteer"]}><VolDashboard /></ProtectedRoute>} />
        <Route path="/app/vol/tasks"     element={<ProtectedRoute allowedRoles={["volunteer"]}><VolTasks    /></ProtectedRoute>} />
        <Route path="/app/vol/schedule"  element={<ProtectedRoute allowedRoles={["volunteer"]}><VolSchedule /></ProtectedRoute>} />
        <Route path="/app/vol/profile"   element={<ProtectedRoute allowedRoles={["volunteer"]}><VolProfile  /></ProtectedRoute>} />

        {/* Admin portal */}
        <Route path="/app/admin/dashboard" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard   /></ProtectedRoute>} />
        <Route path="/app/admin/verify"    element={<ProtectedRoute allowedRoles={["admin"]}><VerifyOrgs       /></ProtectedRoute>} />
        <Route path="/app/admin/approve"   element={<ProtectedRoute allowedRoles={["admin"]}><ApproveCampaigns /></ProtectedRoute>} />
        <Route path="/app/admin/fraud"     element={<ProtectedRoute allowedRoles={["admin"]}><FraudAlerts      /></ProtectedRoute>} />
        <Route path="/app/admin/users"     element={<ProtectedRoute allowedRoles={["admin"]}><ManageUsers      /></ProtectedRoute>} />
        <Route path="/app/admin/map"       element={<ProtectedRoute allowedRoles={["admin"]}><DisasterMap      /></ProtectedRoute>} />
        <Route path="/app/admin/reports"   element={<ProtectedRoute allowedRoles={["admin"]}><Reports          /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
