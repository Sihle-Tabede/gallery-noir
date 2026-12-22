import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartProvider } from './context/CartContext';
import { CartDrawer } from './components/shop/CartDrawer';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { PageTransition } from './components/layout/PageTransition';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LoadingState } from './components/ui/LoadingState';
import { Toaster } from './components/ui/Toaster';
import HomePage from './pages/HomePage';

const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const JournalPage = lazy(() => import('./pages/JournalPage'));
const JournalPostPage = lazy(() => import('./pages/JournalPostPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState message="Checking your session…" fullPage />;
  return user ? children : <Navigate to="/login" replace />;
}

function AdminOnly({ children }) {
  return useAuth().user.role === 'admin' ? children : <NotFoundPage />;
}

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<LoadingState fullPage />}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/marketplace" element={<Navigate to="/shop?dept=originals" replace />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/shop/:slug" element={<ProductPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/blog" element={<JournalPage />} />
              <Route path="/blog/:slug" element={<JournalPostPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/account" element={<Protected><AccountPage /></Protected>} />
              <Route path="/wishlist" element={<Protected><WishlistPage /></Protected>} />
              <Route path="/admin" element={<Protected><AdminOnly><AdminPage /></AdminOnly></Protected>} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </PageTransition>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <HelmetProvider>
        <AuthProvider>
          <WishlistProvider>
            <CartProvider>
            <div className="app-shell">
              <a href="#main-content" className="skip-link">Skip to content</a>
              <SiteHeader />
              <main id="main-content">
                <AnimatedRoutes />
              </main>
              <SiteFooter />
              <Toaster />
              <CartDrawer />
            </div>
            </CartProvider>
          </WishlistProvider>
        </AuthProvider>
      </HelmetProvider>
    </BrowserRouter>
  );
}
