import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { SiteHeader } from './components/home/site-header.jsx';
import { SiteFooter } from './components/home/site-footer.jsx';
import { Toaster } from './components/ui/sonner';
import { PageTransition } from './components/ui/page-transition';
import AboutPage from './app/about/about';
import ContactPage from './app/contacts/contact';
import GalleryPage from './app/gallery/gallery';
import MarketplacePage from './app/marketplace/marketplace';
import ShopPage from './app/shop/shop';
import ProductDetail from './app/shop/ProductDetail';
import HomePage from './pages/homepage/HomePage';
import BlogPage from './app/blog/blog';           
import BlogPost from './app/blog/blog-post';     
import './styles/global.css';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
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
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <SiteHeader />
        <div className="app-shell__main">
          <main>
            <AnimatedRoutes />
          </main>
          <SiteFooter />
        </div>
        <Toaster position="bottom-right" />
      </div>
    </BrowserRouter>
  );
}