import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { CurrencyProvider } from "./contexts/CurrencyContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Lazy load all pages
const Watch = lazy(() => import("./pages/Watch"));
const Install = lazy(() => import("./pages/Install"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Upload = lazy(() => import("./pages/Upload"));
const Channel = lazy(() => import("./pages/Channel"));
const WatchLater = lazy(() => import("./pages/WatchLater"));
const Playlists = lazy(() => import("./pages/Playlists"));
const PlaylistView = lazy(() => import("./pages/PlaylistView"));
const Shorts = lazy(() => import("./pages/Shorts"));
const WatchParty = lazy(() => import("./pages/WatchParty"));
const CreateWatchParty = lazy(() => import("./pages/CreateWatchParty"));
const MoodFeed = lazy(() => import("./pages/MoodFeed"));
const Marketplace = lazy(() => import("./pages/Marketplace"));
const InteractiveLearning = lazy(() => import("./pages/InteractiveLearning"));
const CollaborationStudio = lazy(() => import("./pages/CollaborationStudio"));
const FanMembership = lazy(() => import("./pages/FanMembership"));
const AdvancedSearch = lazy(() => import("./pages/AdvancedSearch"));

// Studio
const StudioLayout = lazy(() => import("./pages/Studio"));
const StudioDashboard = lazy(() => import("./pages/studio/StudioDashboard"));
const StudioContent = lazy(() => import("./pages/studio/StudioContent"));
const StudioAnalytics = lazy(() => import("./pages/studio/StudioAnalytics"));
const StudioMonetization = lazy(() => import("./pages/studio/StudioMonetization"));
const StudioCopyright = lazy(() => import("./pages/studio/StudioCopyright"));
const StudioSupport = lazy(() => import("./pages/studio/StudioSupport"));
const StudioSettings = lazy(() => import("./pages/studio/StudioSettings"));
const StudioCommunity = lazy(() => import("./pages/studio/StudioCommunity"));
const StudioSubtitles = lazy(() => import("./pages/studio/StudioSubtitles"));
const StudioDetection = lazy(() => import("./pages/studio/StudioDetection"));
const StudioCustomization = lazy(() => import("./pages/studio/StudioCustomization"));
const StudioAudio = lazy(() => import("./pages/studio/StudioAudio"));
const StudioVerification = lazy(() => import("./pages/studio/StudioVerification"));
const StudioIdeas = lazy(() => import("./pages/studio/StudioIdeas"));
const StudioABTesting = lazy(() => import("./pages/studio/StudioABTesting"));
const StudioBrandCollab = lazy(() => import("./pages/studio/StudioBrandCollab"));
const StudioCopyrightProtection = lazy(() => import("./pages/studio/StudioCopyrightProtection"));
const StudioCreatorCollab = lazy(() => import("./pages/studio/StudioCreatorCollab"));
const StudioAIOptimization = lazy(() => import("./pages/studio/StudioAIOptimization"));
const StudioMultiLangSubs = lazy(() => import("./pages/studio/StudioMultiLangSubs"));
const StudioChapterEditor = lazy(() => import("./pages/studio/StudioChapterEditor"));
const StudioAutoShorts = lazy(() => import("./pages/studio/StudioAutoShorts"));
const StudioLiveDonations = lazy(() => import("./pages/studio/StudioLiveDonations"));
const StudioLeaderboard = lazy(() => import("./pages/studio/StudioLeaderboard"));
const StudioFanInbox = lazy(() => import("./pages/studio/StudioFanInbox"));
const StudioBoostDashboard = lazy(() => import("./pages/studio/StudioBoostDashboard"));
const StudioSponsorMarketplace = lazy(() => import("./pages/studio/StudioSponsorMarketplace"));
const StudioVideoEditor = lazy(() => import("./pages/studio/StudioVideoEditor"));
const StudioFanClub = lazy(() => import("./pages/studio/StudioFanClub"));
const StudioNotifications = lazy(() => import("./pages/studio/StudioNotifications"));
const StudioTalentRanking = lazy(() => import("./pages/studio/StudioTalentRanking"));
const StudioVRVideo = lazy(() => import("./pages/studio/StudioVRVideo"));
const StudioJobBoard = lazy(() => import("./pages/studio/StudioJobBoard"));
const StudioSentimentAI = lazy(() => import("./pages/studio/StudioSentimentAI"));
const StudioBilling = lazy(() => import("./pages/studio/StudioBilling"));
const StudioCreatorAcademy = lazy(() => import("./pages/studio/StudioCreatorAcademy"));
const StudioContentScheduler = lazy(() => import("./pages/studio/StudioContentScheduler"));
const StudioCommunityPosts = lazy(() => import("./pages/studio/StudioCommunityPosts"));
const StudioPremiere = lazy(() => import("./pages/studio/StudioPremiere"));
const StudioAIEnhancer = lazy(() => import("./pages/studio/StudioAIEnhancer"));
const StudioClipGenerator = lazy(() => import("./pages/studio/StudioClipGenerator"));
const StudioViewerLoyalty = lazy(() => import("./pages/studio/StudioViewerLoyalty"));
const StudioWallet = lazy(() => import("./pages/studio/StudioWallet"));

// Admin
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminUserEdit = lazy(() => import("./pages/admin/AdminUserEdit"));
const AdminVideos = lazy(() => import("./pages/admin/AdminVideos"));
const AdminMonetization = lazy(() => import("./pages/admin/AdminMonetization"));
const AdminCopyright = lazy(() => import("./pages/admin/AdminCopyright"));
const AdminSupport = lazy(() => import("./pages/admin/AdminSupport"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminPaymentConfig = lazy(() => import("./pages/admin/AdminPaymentConfig"));
const AdminAds = lazy(() => import("./pages/admin/AdminAdvertisements"));
const AdminBankReceipts = lazy(() => import("./pages/admin/AdminBankReceipts"));
const AdminVideoAds = lazy(() => import("./pages/admin/AdminVideoAds"));
const AdminWebsiteAds = lazy(() => import("./pages/admin/AdminWebsiteAds"));
const AdminUserAds = lazy(() => import("./pages/admin/AdminUserAds"));
const AdminPaymentRequests = lazy(() => import("./pages/admin/AdminPaymentRequests"));
const AdminCurrencies = lazy(() => import("./pages/admin/AdminCurrencies"));
const AdminLanguages = lazy(() => import("./pages/admin/AdminLanguages"));
const AdminBannedUsers = lazy(() => import("./pages/admin/AdminBannedUsersPage"));
const AdminAffiliates = lazy(() => import("./pages/admin/AdminAffiliates"));
const AdminProfileFields = lazy(() => import("./pages/admin/AdminProfileFields"));
const AdminVerificationReqs = lazy(() => import("./pages/admin/AdminVerificationRequests"));
const AdminMonetizationReqs = lazy(() => import("./pages/admin/AdminMonetizationRequests"));
const AdminRolesPage = lazy(() => import("./pages/admin/AdminRoles"));
const AdminUserActivity = lazy(() => import("./pages/admin/AdminUserActivity"));
const AdminUserReports = lazy(() => import("./pages/admin/AdminUserReports"));
const AdminVideoComments = lazy(() => import("./pages/admin/AdminVideoComments"));
const AdminImportVideos = lazy(() => import("./pages/admin/AdminImportVideos"));
const AdminMovies = lazy(() => import("./pages/admin/AdminMovies"));
const AdminMovieCategories = lazy(() => import("./pages/admin/AdminMovieCategories"));
const AdminShortsManage = lazy(() => import("./pages/admin/AdminShortsManage"));
const AdminShortComments = lazy(() => import("./pages/admin/AdminShortComments"));
const AdminShortSettings = lazy(() => import("./pages/admin/AdminShortSettings"));
const AdminArticles = lazy(() => import("./pages/admin/AdminArticles"));
const AdminCreateArticle = lazy(() => import("./pages/admin/AdminCreateArticle"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminSubCategories = lazy(() => import("./pages/admin/AdminSubCategories"));
const AdminProPlans = lazy(() => import("./pages/admin/AdminProPlans"));
const AdminProSubscriptions = lazy(() => import("./pages/admin/AdminProSubscriptions"));
const AdminThemes = lazy(() => import("./pages/admin/AdminThemes"));
const AdminDesignUpdate = lazy(() => import("./pages/admin/AdminDesignUpdate"));
const AdminDesignCustom = lazy(() => import("./pages/admin/AdminDesignCustom"));
const AdminAnnouncementsPage = lazy(() => import("./pages/admin/tools/AdminAnnouncements"));
const AdminBanUsers = lazy(() => import("./pages/admin/AdminBanUsers"));
const AdminActivitiesPage = lazy(() => import("./pages/admin/tools/AdminActivities"));
const AdminMassNotificationsPage = lazy(() => import("./pages/admin/tools/AdminMassNotifications"));
const AdminInvitationKeysPage = lazy(() => import("./pages/admin/tools/AdminInvitationKeys"));
const AdminUsersInvitationPage = lazy(() => import("./pages/admin/tools/AdminUsersInvitation"));
const AdminAutoSubscribePage = lazy(() => import("./pages/admin/tools/AdminAutoSubscribe"));
const AdminAutoDeletePage = lazy(() => import("./pages/admin/tools/AdminAutoDelete"));
const AdminCleanDeadPage = lazy(() => import("./pages/admin/tools/AdminCleanDead"));
const AdminNewsletterPage = lazy(() => import("./pages/admin/tools/AdminNewsletter"));
const AdminMaintenancePage = lazy(() => import("./pages/admin/tools/AdminMaintenance"));
const AdminReports = lazy(() => import("./pages/admin/AdminReports"));
const AdminPages = lazy(() => import("./pages/admin/AdminPages"));
const AdminSitemap = lazy(() => import("./pages/admin/AdminSitemap"));
const AdminAPIKeys = lazy(() => import("./pages/admin/AdminAPIKeys"));
const AdminPushNotifications = lazy(() => import("./pages/admin/AdminPushNotifications"));
const AdminBackup = lazy(() => import("./pages/admin/AdminBackup"));
const AdminPlatformConfig = lazy(() => import("./pages/admin/AdminPlatformConfig"));
const AdminAISettings = lazy(() => import("./pages/admin/AdminAISettings"));
const AdminAdvancedFeatures = lazy(() => import("./pages/admin/AdminAdvancedFeatures"));
const AdminSecuritySettings = lazy(() => import("./pages/admin/AdminSecuritySettings"));
const AdminActivityDashboard = lazy(() => import("./pages/admin/AdminActivityDashboard"));
const AdminDeviceManagement = lazy(() => import("./pages/admin/AdminDeviceManagement"));
const AdminAudioLibrary = lazy(() => import("./pages/admin/AdminAudioLibrary"));
const AdminNextGenFeatures = lazy(() => import("./pages/admin/AdminNextGenFeatures"));
const AdminCreatorFeatures = lazy(() => import("./pages/admin/AdminCreatorFeatures"));
const AdminStudioManagement = lazy(() => import("./pages/admin/AdminStudioManagement"));
const AdminBoostCampaigns = lazy(() => import("./pages/admin/AdminBoostCampaigns"));
const AdminEcosystemFeatures = lazy(() => import("./pages/admin/AdminEcosystemFeatures"));
const AdminPlatformManagement = lazy(() => import("./pages/admin/AdminPlatformManagement"));
const AdminMobileAPI = lazy(() => import("./pages/admin/AdminMobileAPI"));
const AdminCategoryTags = lazy(() => import("./pages/admin/AdminCategoryTags"));
const AdminReportModeration = lazy(() => import("./pages/admin/AdminReportModeration"));
const AdminHealthDashboard = lazy(() => import("./pages/admin/AdminHealthDashboard"));
const AdminGrowthFeatures = lazy(() => import("./pages/admin/AdminGrowthFeatures"));
const AdminWithdrawals = lazy(() => import("./pages/admin/AdminWithdrawals"));
const AdminEngagementSystems = lazy(() => import("./pages/admin/AdminEngagementSystems"));
const AdminPlaceholder = lazy(() => import("./pages/admin/AdminPlaceholder"));

const Loading = () => (
  <div className="flex h-screen items-center justify-center bg-background">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
    <CurrencyProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/watch/:id" element={<Watch />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/install" element={<Install />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/channel/:userId" element={<Channel />} />
            <Route path="/shorts" element={<Shorts />} />
            <Route path="/watch-later" element={<WatchLater />} />
            <Route path="/watch-party/:roomId" element={<WatchParty />} />
            <Route path="/create-watch-party" element={<CreateWatchParty />} />
            <Route path="/playlists" element={<Playlists />} />
            <Route path="/playlist/:id" element={<PlaylistView />} />
            <Route path="/mood-feed" element={<MoodFeed />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/learning" element={<InteractiveLearning />} />
            <Route path="/collaboration" element={<CollaborationStudio />} />
            <Route path="/membership" element={<FanMembership />} />
            <Route path="/search" element={<AdvancedSearch />} />

            {/* Studio */}
            <Route path="/studio" element={<StudioLayout />}>
              <Route index element={<StudioDashboard />} />
              <Route path="content" element={<StudioContent />} />
              <Route path="analytics" element={<StudioAnalytics />} />
              <Route path="community" element={<StudioCommunity />} />
              <Route path="subtitles" element={<StudioSubtitles />} />
              <Route path="detection" element={<StudioDetection />} />
              <Route path="monetization" element={<StudioMonetization />} />
              <Route path="billing" element={<StudioBilling />} />
              <Route path="customization" element={<StudioCustomization />} />
              <Route path="audio" element={<StudioAudio />} />
              <Route path="copyright" element={<StudioCopyright />} />
              <Route path="support" element={<StudioSupport />} />
              <Route path="settings" element={<StudioSettings />} />
              <Route path="verification" element={<StudioVerification />} />
              <Route path="ideas" element={<StudioIdeas />} />
              <Route path="ab-testing" element={<StudioABTesting />} />
              <Route path="brand-collab" element={<StudioBrandCollab />} />
              <Route path="copyright-protection" element={<StudioCopyrightProtection />} />
              <Route path="creator-collab" element={<StudioCreatorCollab />} />
              <Route path="ai-optimization" element={<StudioAIOptimization />} />
              <Route path="multi-lang-subs" element={<StudioMultiLangSubs />} />
              <Route path="chapter-editor" element={<StudioChapterEditor />} />
              <Route path="auto-shorts" element={<StudioAutoShorts />} />
              <Route path="live-donations" element={<StudioLiveDonations />} />
              <Route path="leaderboard" element={<StudioLeaderboard />} />
              <Route path="fan-inbox" element={<StudioFanInbox />} />
              <Route path="boost" element={<StudioBoostDashboard />} />
              <Route path="sponsor-marketplace" element={<StudioSponsorMarketplace />} />
              <Route path="video-editor" element={<StudioVideoEditor />} />
              <Route path="fan-club" element={<StudioFanClub />} />
              <Route path="notifications" element={<StudioNotifications />} />
              <Route path="talent-ranking" element={<StudioTalentRanking />} />
              <Route path="vr-video" element={<StudioVRVideo />} />
              <Route path="job-board" element={<StudioJobBoard />} />
              <Route path="sentiment-ai" element={<StudioSentimentAI />} />
              <Route path="creator-academy" element={<StudioCreatorAcademy />} />
              <Route path="content-scheduler" element={<StudioContentScheduler />} />
              <Route path="community-posts" element={<StudioCommunityPosts />} />
              <Route path="premiere" element={<StudioPremiere />} />
              <Route path="ai-enhancer" element={<StudioAIEnhancer />} />
              <Route path="clip-generator" element={<StudioClipGenerator />} />
              <Route path="viewer-loyalty" element={<StudioViewerLoyalty />} />
              <Route path="wallet" element={<StudioWallet />} />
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
              <Route path="payments/withdrawals" element={<AdminWithdrawals />} />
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
              <Route path="shorts" element={<AdminShortsManage />} />
              <Route path="shorts/comments" element={<AdminShortComments />} />
              <Route path="shorts/settings" element={<AdminShortSettings />} />
              <Route path="articles" element={<AdminArticles />} />
              <Route path="articles/create" element={<AdminCreateArticle />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="categories/sub" element={<AdminSubCategories />} />
              <Route path="pro" element={<AdminProPlans />} />
              <Route path="pro/subscriptions" element={<AdminProSubscriptions />} />
              <Route path="design/themes" element={<AdminThemes />} />
              <Route path="design/update" element={<AdminDesignUpdate />} />
              <Route path="design/custom" element={<AdminDesignCustom />} />
              <Route path="tools/announcements" element={<AdminAnnouncementsPage />} />
              <Route path="tools/ban-users" element={<AdminBanUsers />} />
              <Route path="tools/activities" element={<AdminActivitiesPage />} />
              <Route path="tools/notifications" element={<AdminMassNotificationsPage />} />
              <Route path="tools/invitation-keys" element={<AdminInvitationKeysPage />} />
              <Route path="tools/users-invitation" element={<AdminUsersInvitationPage />} />
              <Route path="tools/auto-subscribe" element={<AdminAutoSubscribePage />} />
              <Route path="tools/auto-delete" element={<AdminAutoDeletePage />} />
              <Route path="tools/clean-dead" element={<AdminCleanDeadPage />} />
              <Route path="tools/newsletter" element={<AdminNewsletterPage />} />
              <Route path="tools/maintenance" element={<AdminMaintenancePage />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="pages" element={<AdminPages />} />
              <Route path="sitemap" element={<AdminSitemap />} />
              <Route path="api" element={<AdminAPIKeys />} />
              <Route path="api/push-notifications" element={<AdminPushNotifications />} />
              <Route path="backup" element={<AdminBackup />} />
              <Route path="ai-settings" element={<AdminAISettings />} />
              <Route path="advanced-features" element={<AdminAdvancedFeatures />} />
              <Route path="security" element={<AdminSecuritySettings />} />
              <Route path="security/activity-logs" element={<AdminActivityDashboard />} />
              <Route path="security/devices" element={<AdminDeviceManagement />} />
              <Route path="audio-library" element={<AdminAudioLibrary />} />
              <Route path="nextgen-features" element={<AdminNextGenFeatures />} />
              <Route path="creator-features" element={<AdminCreatorFeatures />} />
              <Route path="studio-management" element={<AdminStudioManagement />} />
              <Route path="boost-campaigns" element={<AdminBoostCampaigns />} />
              <Route path="ecosystem-features" element={<AdminEcosystemFeatures />} />
              <Route path="platform-management" element={<AdminPlatformManagement />} />
              <Route path="mobile-api" element={<AdminMobileAPI />} />
              <Route path="category-tags" element={<AdminCategoryTags />} />
              <Route path="report-moderation" element={<AdminReportModeration />} />
              <Route path="health-dashboard" element={<AdminHealthDashboard />} />
              <Route path="growth-features" element={<AdminGrowthFeatures />} />
              <Route path="engagement-systems" element={<AdminEngagementSystems />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
    </CurrencyProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
