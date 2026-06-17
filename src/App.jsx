import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SiteHeader } from './components/home/site-header.jsx';
import { SiteFooter } from './components/home/site-footer.jsx';
import { Toaster } from './components/ui/sonner';
import AboutPage from './app/about/about';
import ContactPage from './app/contacts/contact';
import GalleryPage from './app/gallery/gallery';
import MarketplacePage from './app/marketplace/marketplace';
import ShopPage from './app/shop/shop';

import HomePage from './pages/homepage/HomePage';   // adjust path if needed
import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <SiteHeader />
        <div className="app-shell__main">
          <main>
            <Routes>

              {/* Home route */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/shop" element={<ShopPage />} />
              
            </Routes>
          </main>
          <SiteFooter />
        </div>
        <Toaster position="bottom-right" />
      </div>
    </BrowserRouter>
  );
}