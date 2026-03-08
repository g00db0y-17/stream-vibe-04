import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Index from "./pages/Index";
import Watch from "./pages/Watch";
import Install from "./pages/Install";
import Onboarding from "./pages/Onboarding";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Upload from "./pages/Upload";
import Channel from "./pages/Channel";
import StudioLayout from "./pages/Studio";
import StudioDashboard from "./pages/studio/StudioDashboard";
import StudioContent from "./pages/studio/StudioContent";
import StudioAnalytics from "./pages/studio/StudioAnalytics";
import StudioMonetization from "./pages/studio/StudioMonetization";
import StudioCopyright from "./pages/studio/StudioCopyright";
import StudioSupport from "./pages/studio/StudioSupport";
import StudioSettings from "./pages/studio/StudioSettings";
import StudioCommunity from "./pages/studio/StudioCommunity";
import StudioSubtitles from "./pages/studio/StudioSubtitles";
import StudioDetection from "./pages/studio/StudioDetection";
import StudioCustomization from "./pages/studio/StudioCustomization";
import StudioAudio from "./pages/studio/StudioAudio";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminUserEdit from "./pages/admin/AdminUserEdit";
import AdminVideos from "./pages/admin/AdminVideos";
import AdminMonetization from "./pages/admin/AdminMonetization";
import AdminCopyright from "./pages/admin/AdminCopyright";
import AdminSupport from "./pages/admin/AdminSupport";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminPlaceholder from "./pages/admin/AdminPlaceholder";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Placeholder wrappers
const AdminPaymentConfig = () => <AdminPlaceholder title="Payment Configuration" description="Configure payment methods, gateways, and payout settings" />;
const AdminAds = () => <AdminPlaceholder title="Advertisement Settings" description="Configure platform advertisement policies" />;
const AdminBankReceipts = () => <AdminPlaceholder title="Manage Bank Receipts" description="View and verify bank transfer receipts from users" />;
const AdminVideoAds = () => <AdminPlaceholder title="Manage Video Ads" description="Configure pre-roll, mid-roll, and post-roll video advertisements" />;
const AdminWebsiteAds = () => <AdminPlaceholder title="Manage Website Ads" description="Configure banner and sidebar advertisements" />;
const AdminUserAds = () => <AdminPlaceholder title="Manage User Ads" description="Review and manage user-submitted advertisements" />;
const AdminPaymentRequests = () => <AdminPlaceholder title="Payment Requests" description="Process pending creator payment/withdrawal requests" />;
const AdminCurrencies = () => <AdminPlaceholder title="Manage Currencies" description="Configure supported currencies and exchange rates" />;
const AdminLanguages = () => <AdminPlaceholder title="Languages" description="Manage platform languages and translations" />;
const AdminBannedUsers = () => <AdminPlaceholder title="Banned Users" description="View and manage banned users, lift bans" />;
const AdminAffiliates = () => <AdminPlaceholder title="Affiliates Settings" description="Configure affiliate program, referral commissions and tracking" />;
const AdminProfileFields = () => <AdminPlaceholder title="Manage Custom Profile Fields" description="Add custom fields to user profiles (location, social links, etc.)" />;
const AdminVerificationReqs = () => <AdminPlaceholder title="Manage Verification Requests" description="Review and approve/reject creator verification badge requests" />;
const AdminMonetizationReqs = () => <AdminPlaceholder title="Manage Monetization Requests" description="Review pending monetization applications from creators" />;
import AdminRolesPage from "./pages/admin/AdminRoles";
const AdminUserActivity = () => <AdminPlaceholder title="User Activity Logs" description="Track user login history, actions, and security events" />;
const AdminUserReports = () => <AdminPlaceholder title="User Reports" description="View reports filed against users for violations" />;
const AdminVideoComments = () => <AdminPlaceholder title="Manage Video Comments" description="Review, moderate and delete video comments across the platform" />;
const AdminImportVideos = () => <AdminPlaceholder title="Import Videos" description="Bulk import videos from YouTube, Vimeo or external URLs" />;
const AdminMovies = () => <AdminPlaceholder title="Manage Movies" description="Add, edit and manage movie content library" />;
const AdminMovieCategories = () => <AdminPlaceholder title="Manage Movie Categories" description="Create and organize movie genres and categories" />;
const AdminShorts = () => <AdminPlaceholder title="Manage Shorts / Reels" description="View, moderate and manage short-form video content" />;
const AdminShortComments = () => <AdminPlaceholder title="Manage Short Comments" description="Review and moderate comments on shorts/reels" />;
const AdminShortSettings = () => <AdminPlaceholder title="Shorts Settings" description="Configure max duration, upload limits and shorts feed algorithm" />;
const AdminArticles = () => <AdminPlaceholder title="Manage Articles" description="View, edit and delete published articles" />;
const AdminCreateArticle = () => <AdminPlaceholder title="Create New Article" description="Write and publish a new blog article" />;
const AdminCategories = () => <AdminPlaceholder title="Manage Categories" description="Create and manage content categories" />;
const AdminSubCategories = () => <AdminPlaceholder title="Manage Sub Categories" description="Create and manage sub categories under parent categories" />;
const AdminPro = () => <AdminPlaceholder title="Pro Plans" description="Configure premium subscription plans" />;
const AdminProSubs = () => <AdminPlaceholder title="Pro Subscriptions" description="View active premium subscriptions" />;
const AdminDesign = () => <AdminPlaceholder title="Themes" description="Choose and customize platform themes" />;
const AdminDesignUpdate = () => <AdminPlaceholder title="Update Website Design" description="Update colors, fonts, logos and overall website appearance" />;
const AdminDesignCustom = () => <AdminPlaceholder title="Custom Design" description="Write custom CSS and advanced design customizations" />;
const AdminAnnouncements = () => <AdminPlaceholder title="Manage Announcements" description="Create and manage platform-wide announcements" />;
const AdminBanUsers = () => <AdminPlaceholder title="Ban Users" description="Quick ban tool for blocking users from the platform" />;
const AdminActivities = () => <AdminPlaceholder title="Manage Activities" description="Monitor and manage user activities across the platform" />;
const AdminNotifications = () => <AdminPlaceholder title="Mass Notifications" description="Send notifications to all users" />;
const AdminInvitationKeys = () => <AdminPlaceholder title="Manage Invitation Keys" description="Generate and manage invitation keys for new users" />;
const AdminUsersInvitation = () => <AdminPlaceholder title="Users Invitation" description="Invite users via email or bulk invitation links" />;
const AdminAutoSubscribe = () => <AdminPlaceholder title="Auto Subscribe" description="Configure automatic subscription rules for new users" />;
const AdminAutoDelete = () => <AdminPlaceholder title="Auto Delete Videos" description="Set rules for automatic video deletion (inactive, flagged, expired)" />;
const AdminCleanDead = () => <AdminPlaceholder title="Clean Dead Videos" description="Find and remove broken or unavailable video links" />;
const AdminNewsletter = () => <AdminPlaceholder title="Newsletter" description="Create and send email newsletters to subscribers" />;
const AdminMaintenance = () => <AdminPlaceholder title="Maintenance Mode" description="Enable/disable maintenance mode" />;
const AdminReports = () => <AdminPlaceholder title="Reports" description="View platform analytics and reports" />;
const AdminPages = () => <AdminPlaceholder title="Pages" description="Manage static pages (About, Terms, Privacy)" />;
const AdminSitemap = () => <AdminPlaceholder title="Sitemap" description="Manage site navigation structure" />;
const AdminAPI = () => <AdminPlaceholder title="Manage API Access Keys" description="Generate, manage and revoke API access keys for third-party integrations" />;
const AdminPushNotifications = () => <AdminPlaceholder title="Push Notifications System" description="Configure push notification settings for mobile and web apps" />;
const AdminBackup = () => <AdminPlaceholder title="Backup" description="Database backup and restore options" />;
const AdminPlatformConfig = () => <AdminPlaceholder title="Platform Configuration" description="Advanced platform settings" />;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/watch/:id" element={<Watch />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/install" element={<Install />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/channel/:userId" element={<Channel />} />

            {/* Studio */}
            <Route path="/studio" element={<StudioLayout />}>
              <Route index element={<StudioDashboard />} />
              <Route path="content" element={<StudioContent />} />
              <Route path="analytics" element={<StudioAnalytics />} />
              <Route path="community" element={<StudioCommunity />} />
              <Route path="subtitles" element={<StudioSubtitles />} />
              <Route path="detection" element={<StudioDetection />} />
              <Route path="monetization" element={<StudioMonetization />} />
              <Route path="customization" element={<StudioCustomization />} />
              <Route path="audio" element={<StudioAudio />} />
              <Route path="copyright" element={<StudioCopyright />} />
              <Route path="support" element={<StudioSupport />} />
              <Route path="settings" element={<StudioSettings />} />
            </Route>

            {/* Admin */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="users/edit/:userId" element={<AdminUserEdit />} />
              <Route path="users/affiliates" element={<AdminAffiliates />} />
              <Route path="users/profile-fields" element={<AdminProfileFields />} />
              <Route path="users/verification" element={<AdminVerificationReqs />} />
              <Route path="users/monetization-requests" element={<AdminMonetizationReqs />} />
              <Route path="users/banned" element={<AdminBannedUsers />} />
              <Route path="users/roles" element={<AdminRolesPage />} />
              <Route path="users/activity" element={<AdminUserActivity />} />
              <Route path="users/reports" element={<AdminUserReports />} />
              <Route path="videos" element={<AdminVideos />} />
              <Route path="videos/comments" element={<AdminVideoComments />} />
              <Route path="videos/import" element={<AdminImportVideos />} />
              <Route path="monetization" element={<AdminMonetization />} />
              <Route path="payments/config" element={<AdminPaymentConfig />} />
              <Route path="payments/receipts" element={<AdminBankReceipts />} />
              <Route path="payments/requests" element={<AdminPaymentRequests />} />
              <Route path="payments/currencies" element={<AdminCurrencies />} />
              <Route path="ads" element={<AdminAds />} />
              <Route path="ads/video" element={<AdminVideoAds />} />
              <Route path="ads/website" element={<AdminWebsiteAds />} />
              <Route path="ads/users" element={<AdminUserAds />} />
              <Route path="copyright" element={<AdminCopyright />} />
              <Route path="support" element={<AdminSupport />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="settings/platform" element={<AdminPlatformConfig />} />
              <Route path="languages" element={<AdminLanguages />} />
              <Route path="movies" element={<AdminMovies />} />
              <Route path="movies/categories" element={<AdminMovieCategories />} />
              <Route path="shorts" element={<AdminShorts />} />
              <Route path="shorts/comments" element={<AdminShortComments />} />
              <Route path="shorts/settings" element={<AdminShortSettings />} />
              <Route path="articles" element={<AdminArticles />} />
              <Route path="articles/create" element={<AdminCreateArticle />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="categories/sub" element={<AdminSubCategories />} />
              <Route path="pro" element={<AdminPro />} />
              <Route path="pro/subscriptions" element={<AdminProSubs />} />
              <Route path="design/themes" element={<AdminDesign />} />
              <Route path="design/update" element={<AdminDesignUpdate />} />
              <Route path="design/custom" element={<AdminDesignCustom />} />
              <Route path="tools/announcements" element={<AdminAnnouncements />} />
              <Route path="tools/ban-users" element={<AdminBanUsers />} />
              <Route path="tools/activities" element={<AdminActivities />} />
              <Route path="tools/notifications" element={<AdminNotifications />} />
              <Route path="tools/invitation-keys" element={<AdminInvitationKeys />} />
              <Route path="tools/users-invitation" element={<AdminUsersInvitation />} />
              <Route path="tools/auto-subscribe" element={<AdminAutoSubscribe />} />
              <Route path="tools/auto-delete" element={<AdminAutoDelete />} />
              <Route path="tools/clean-dead" element={<AdminCleanDead />} />
              <Route path="tools/newsletter" element={<AdminNewsletter />} />
              <Route path="tools/maintenance" element={<AdminMaintenance />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="pages" element={<AdminPages />} />
              <Route path="sitemap" element={<AdminSitemap />} />
              <Route path="api" element={<AdminAPI />} />
              <Route path="api/push-notifications" element={<AdminPushNotifications />} />
              <Route path="backup" element={<AdminBackup />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
