import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";

// Import Translation Provider
import { LanguageProvider } from "./context/LanguageContext";

// Lazy-loaded public pages
const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const EmailVerificationPage = lazy(() => import("./pages/EmailVerificationPage"));
const PricingPage = lazy(() => import("./pages/PricingPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));

// Lazy-loaded private dashboard views
const OperationsCenterPage = lazy(() => import("./pages/OperationsCenterPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ChatPage = lazy(() => import("./pages/ChatPage"));
const LeadsPage = lazy(() => import("./pages/LeadsPage"));
const AppointmentsPage = lazy(() => import("./pages/AppointmentsPage"));
const PromptStudio = lazy(() => import("./pages/PromptStudio"));
const DocumentsPage = lazy(() => import("./pages/DocumentsPage"));
const AILearningPage = lazy(() => import("./pages/AILearningPage"));
const HealthPage = lazy(() => import("./pages/HealthPage"));
const ChannelsPage = lazy(() => import("./pages/ChannelsPage"));
const DecisionCenterPage = lazy(() => import("./pages/DecisionCenterPage"));
const AgentsPage = lazy(() => import("./pages/AgentsPage"));
const ObservabilityPage = lazy(() => import("./pages/ObservabilityPage"));
const SecurityPage = lazy(() => import("./pages/SecurityPage"));
const MissionControlPage = lazy(() => import("./pages/MissionControlPage"));
const AuditLogPage = lazy(() => import("./pages/AuditLogPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const RoleManagementPage = lazy(() => import("./pages/RoleManagementPage"));

// Session Route Guard check
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("nexus_token");
  return token ? children : <Navigate to="/login" replace />;
};

// Premium loading skeleton fallback
const PageLoader = () => (
  <div className="min-h-screen bg-[#030014] flex flex-col items-center justify-center space-y-4">
    <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/25 animate-bounce">
      N
    </div>
    <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden relative">
      <div className="h-full bg-gradient-to-r from-purple-600 to-cyan-500 absolute left-0 top-0 w-2/3 rounded-full animate-pulse"></div>
    </div>
    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Loading Workspace...</span>
  </div>
);

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Tiers */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/email-verification" element={<EmailVerificationPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Dashboard Private Views */}
            <Route
              path="/operations"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <OperationsCenterPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <DashboardPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/conversations"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <ChatPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/leads"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <LeadsPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/appointments"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <AppointmentsPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/prompt-studio"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <PromptStudio />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/documents"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <DocumentsPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/learning"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <AILearningPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/health"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <HealthPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/channels"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <ChannelsPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/decision-center"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <DecisionCenterPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/agents"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <AgentsPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/observability"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <ObservabilityPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/security"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <SecurityPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/mission-control"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <MissionControlPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/audit-logs"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <AuditLogPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <ProfilePage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/roles"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <RoleManagementPage />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />

            {/* Fallback wildcard */}
            <Route path="*" element={<Navigate to="/operations" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
