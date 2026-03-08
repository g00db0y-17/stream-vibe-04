import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Watch from "./pages/Watch";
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
import AdminVideos from "./pages/admin/AdminVideos";
import AdminMonetization from "./pages/admin/AdminMonetization";
import AdminCopyright from "./pages/admin/AdminCopyright";
import AdminSupport from "./pages/admin/AdminSupport";
import AdminSettings from "./pages/admin/AdminSettings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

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
              <Route path="videos" element={<AdminVideos />} />
              <Route path="monetization" element={<AdminMonetization />} />
              <Route path="copyright" element={<AdminCopyright />} />
              <Route path="support" element={<AdminSupport />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
