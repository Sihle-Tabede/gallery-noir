import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { SiteHeader } from './components/home/site-header.jsx';
import { SiteFooter } from './components/home/site-footer.jsx';
import { Toaster } from './components/ui/sonner';
import { PageTransition } from './components/ui/page-transition';
import HomePage from './pages/homepage/HomePage.jsx';
import './styles/global.css';
import { useAuth } from './context/AuthContext';

const AboutPage = lazy(() => import('./app/about/about'));
const BlogPage = lazy(() => import('./app/blog/blog'));
const BlogPost = lazy(() => import('./app/blog/blog-post'));
const ContactPage = lazy(() => import('./app/contacts/contact'));
const GalleryPage = lazy(() => import('./app/gallery/gallery'));
const LoginPage = lazy(() => import('./pages/LoginPage/LoginPage'));
const MarketplacePage = lazy(() => import('./app/marketplace/marketplace'));
const ProductDetail = lazy(() => import('./app/shop/ProductDetail'));
const RegisterPage = lazy(() => import('./pages/RegisterPage/RegisterPage'));
const ShopPage = lazy(() => import('./app/shop/shop'));

const AccountPage = lazy(() => import('./pages/AccountPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="route-loading" role="status">Checking your session…</p>;
  return user ? children : <Navigate to="/login" replace />;
}

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<div className="route-loading" role="status">Curating the page…</div>}>
       <Routes location={location} key={location.pathname}>
        <Route path="/" element={
          <PageTransition><HomePage /></PageTransition>
        } />
        <Route path="/about" element={
          <PageTransition><AboutPage /></PageTransition>
        } />
        <Route path="/contact" element={
          <PageTransition><ContactPage /></PageTransition>
        } />
        <Route path="/gallery" element={
          <PageTransition><GalleryPage /></PageTransition>
        } />
        <Route path="/marketplace" element={
          <PageTransition><MarketplacePage /></PageTransition>
        } />
        <Route path="/shop" element={
          <PageTransition><ShopPage /></PageTransition>
        } />
        <Route path="/shop/:slug" element={
          <PageTransition><ProductDetail /></PageTransition>
        } />
        <Route path="/blog" element={
          <PageTransition><BlogPage /></PageTransition>
        } />
        <Route path="/blog/:slug" element={
          <PageTransition><BlogPost /></PageTransition>
        } />
        <Route path="/register" element={
          <PageTransition><RegisterPage /></PageTransition>
        } />
        <Route path="/login" element={
          <PageTransition><LoginPage /></PageTransition>
        } />
        <Route path="/account" element={<Protected><AccountPage /></Protected>} />
        <Route path="/wishlist" element={<Protected><WishlistPage /></Protected>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="*" element={
          <PageTransition>
            <section className="empty-state container container--narrow section--lg">
              <p className="eyebrow">404 · Off the wall</p>
              <h1 className="page-title">This page is not in the collection.</h1>
              <p className="section-lead">The work may have moved, or the address may be incomplete.</p>
              <Link to="/gallery" className="button button--default button--lg">Return to the gallery</Link>
            </section>
          </PageTransition>
        } />
       </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <SiteHeader />
        <div className="app-shell__main">
          <main id="main-content">
            <AnimatedRoutes />
          </main>
          <SiteFooter />
        </div>
        <Toaster position="bottom-right" />
      </div>
    </BrowserRouter>
  );
}
