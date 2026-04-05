import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useAlert } from '../../contexts/AlertContext';

// Layout Components
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';
import MobileMenu from './MobileMenu';
import QuickActions from './QuickActions';
import NotificationPanel from './NotificationPanel';
import SearchModal from './SearchModal';
import LoadingOverlay from '../common/LoadingOverlay';

const Layout = ({ children }) => {
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const { theme } = useTheme();
  const { alerts, unreadCount } = useAlert();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle route changes
  useEffect(() => {
    // Close mobile menu on route change
    setMobileMenuOpen(false);
    
    // Scroll to top on route change
    window.scrollTo(0, 0);
    
    // Simulate loading for route transitions
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, [location]);

  // Apply theme class to body
  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + K for search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
      }
      
      // Ctrl/Cmd + B to toggle sidebar
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        setSidebarOpen(prev => !prev);
      }
      
      // Escape to close modals
      if (e.key === 'Escape') {
        if (searchModalOpen) setSearchModalOpen(false);
        if (notificationPanelOpen) setNotificationPanelOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchModalOpen, notificationPanelOpen, mobileMenuOpen]);

  // Check if current route is auth page
  const isAuthPage = ['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname);
  
  // Check if current route is public page (no sidebar)
  const isPublicPage = isAuthPage || ['/', '/pricing', '/features', '/about', '/contact', '/privacy-policy', '/terms'].includes(location.pathname);

  if (authLoading) {
    return <LoadingOverlay message="Loading your trading dashboard..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 to-dark-100 dark:from-dark-900 dark:to-dark-950 transition-colors duration-300">
      {/* Global Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-dark-900/80 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-dark-300 font-medium">Loading...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header - Always visible except on auth pages */}
      {!isAuthPage && (
        <Header
          scrolled={scrolled}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          notificationPanelOpen={notificationPanelOpen}
          setNotificationPanelOpen={setNotificationPanelOpen}
          searchModalOpen={searchModalOpen}
          setSearchModalOpen={setSearchModalOpen}
          unreadNotifications={unreadCount}
        />
      )}

      {/* Main Content Area */}
      <div className="flex">
        {/* Sidebar - Only for authenticated users on non-public pages */}
        {user && !isPublicPage && (
          <Sidebar
            open={sidebarOpen}
            setOpen={setSidebarOpen}
            currentPath={location.pathname}
          />
        )}

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 ${
          user && !isPublicPage && !sidebarOpen ? 'ml-0 lg:ml-20' : 
          user && !isPublicPage && sidebarOpen ? 'ml-0 lg:ml-64' : 
          'ml-0'
        }`}>
          {/* Page Content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Quick Actions - Floating action buttons */}
          {user && !isPublicPage && (
            <QuickActions />
          )}
        </main>
      </div>

      {/* Mobile Menu */}
      <MobileMenu
        open={mobileMenuOpen}
        setOpen={setMobileMenuOpen}
        currentPath={location.pathname}
      />

      {/* Notification Panel */}
      <NotificationPanel
        open={notificationPanelOpen}
        setOpen={setNotificationPanelOpen}
        alerts={alerts}
      />

      {/* Search Modal */}
      <SearchModal
        open={searchModalOpen}
        setOpen={setSearchModalOpen}
      />

      {/* Footer - Only on public pages */}
      {isPublicPage && <Footer />}

      {/* Development Banner */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-warning-500 text-warning-950 text-xs font-bold px-3 py-1 rounded-full shadow-lg z-40">
          DEVELOPMENT MODE
        </div>
      )}

      {/* Connection Status Indicator */}
      <div className="fixed bottom-4 left-4 flex items-center space-x-2 z-40">
        <div className="w-2 h-2 rounded-full bg-success-500 animate-pulse"></div>
        <span className="text-xs text-dark-500 dark:text-dark-400 font-medium">
          Connected
        </span>
      </div>

      {/* Scroll to Top Button */}
      {scrolled && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-20 right-4 bg-primary-500 hover:bg-primary-600 text-white p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 z-40"
          aria-label="Scroll to top"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default Layout;