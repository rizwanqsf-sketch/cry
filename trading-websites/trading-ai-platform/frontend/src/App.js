import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import { AnimatePresence } from 'framer-motion';

// Context Providers
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { SocketProvider } from './contexts/SocketContext';
import { AlertProvider } from './contexts/AlertContext';

// Layout Components
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Public Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import PrivacyPolicyPage from './pages/legal/PrivacyPolicyPage';
import TermsPage from './pages/legal/TermsPage';
import PricingPage from './pages/PricingPage';
import FeaturesPage from './pages/FeaturesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

// Protected Pages
import DashboardPage from './pages/dashboard/DashboardPage';
import AlertsPage from './pages/alerts/AlertsPage';
import MarketsPage from './pages/markets/MarketsPage';
import PortfolioPage from './pages/portfolio/PortfolioPage';
import AIAgentPage from './pages/ai-agent/AIAgentPage';
import SettingsPage from './pages/settings/SettingsPage';
import SubscriptionPage from './pages/subscription/SubscriptionPage';
import ProfilePage from './pages/profile/ProfilePage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import AnalyticsPage from './pages/analytics/AnalyticsPage';

// Error Pages
import NotFoundPage from './pages/errors/NotFoundPage';
import UnauthorizedPage from './pages/errors/UnauthorizedPage';
import ServerErrorPage from './pages/errors/ServerErrorPage';

// Initialize Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate initial loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-900 to-dark-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-dark-300 font-medium">Loading Trading AI Platform...</p>
        </div>
      </div>
    );
  }

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <SocketProvider>
              <AlertProvider>
                <Router>
                  <AnimatePresence mode="wait">
                    <div className="min-h-screen bg-gradient-to-br from-dark-50 to-dark-100 dark:from-dark-900 dark:to-dark-950 transition-colors duration-300">
                      <Routes>
                        {/* Public Routes */}
                        <Route path="/" element={<Layout><HomePage /></Layout>} />
                        <Route path="/login" element={<Layout><LoginPage /></Layout>} />
                        <Route path="/register" element={<Layout><RegisterPage /></Layout>} />
                        <Route path="/forgot-password" element={<Layout><ForgotPasswordPage /></Layout>} />
                        <Route path="/reset-password" element={<Layout><ResetPasswordPage /></Layout>} />
                        <Route path="/privacy-policy" element={<Layout><PrivacyPolicyPage /></Layout>} />
                        <Route path="/terms" element={<Layout><TermsPage /></Layout>} />
                        <Route path="/pricing" element={<Layout><PricingPage /></Layout>} />
                        <Route path="/features" element={<Layout><FeaturesPage /></Layout>} />
                        <Route path="/about" element={<Layout><AboutPage /></Layout>} />
                        <Route path="/contact" element={<Layout><ContactPage /></Layout>} />

                        {/* Protected Routes */}
                        <Route path="/dashboard" element={
                          <ProtectedRoute>
                            <Layout><DashboardPage /></Layout>
                          </ProtectedRoute>
                        } />
                        <Route path="/alerts" element={
                          <ProtectedRoute>
                            <Layout><AlertsPage /></Layout>
                          </ProtectedRoute>
                        } />
                        <Route path="/markets" element={
                          <ProtectedRoute>
                            <Layout><MarketsPage /></Layout>
                          </ProtectedRoute>
                        } />
                        <Route path="/portfolio" element={
                          <ProtectedRoute>
                            <Layout><PortfolioPage /></Layout>
                          </ProtectedRoute>
                        } />
                        <Route path="/ai-agent" element={
                          <ProtectedRoute>
                            <Layout><AIAgentPage /></Layout>
                          </ProtectedRoute>
                        } />
                        <Route path="/settings" element={
                          <ProtectedRoute>
                            <Layout><SettingsPage /></Layout>
                          </ProtectedRoute>
                        } />
                        <Route path="/subscription" element={
                          <ProtectedRoute>
                            <Layout><SubscriptionPage /></Layout>
                          </ProtectedRoute>
                        } />
                        <Route path="/profile" element={
                          <ProtectedRoute>
                            <Layout><ProfilePage /></Layout>
                          </ProtectedRoute>
                        } />
                        <Route path="/notifications" element={
                          <ProtectedRoute>
                            <Layout><NotificationsPage /></Layout>
                          </ProtectedRoute>
                        } />
                        <Route path="/analytics" element={
                          <ProtectedRoute>
                            <Layout><AnalyticsPage /></Layout>
                          </ProtectedRoute>
                        } />

                        {/* Error Routes */}
                        <Route path="/404" element={<Layout><NotFoundPage /></Layout>} />
                        <Route path="/401" element={<Layout><UnauthorizedPage /></Layout>} />
                        <Route path="/500" element={<Layout><ServerErrorPage /></Layout>} />

                        {/* Catch-all Route */}
                        <Route path="*" element={<Navigate to="/404" replace />} />
                      </Routes>

                      {/* Toast Notifications */}
                      <Toaster
                        position="top-right"
                        toastOptions={{
                          duration: 4000,
                          style: {
                            background: 'var(--tw-dark-800)',
                            color: 'var(--tw-dark-100)',
                            border: '1px solid var(--tw-dark-700)',
                            borderRadius: '0.75rem',
                            padding: '1rem',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                          },
                          success: {
                            iconTheme: {
                              primary: 'var(--tw-success-500)',
                              secondary: 'var(--tw-dark-800)',
                            },
                          },
                          error: {
                            iconTheme: {
                              primary: 'var(--tw-danger-500)',
                              secondary: 'var(--tw-dark-800)',
                            },
                          },
                          loading: {
                            iconTheme: {
                              primary: 'var(--tw-primary-500)',
                              secondary: 'var(--tw-dark-800)',
                            },
                          },
                        }}
                      />
                    </div>
                  </AnimatePresence>
                </Router>
              </AlertProvider>
            </SocketProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;