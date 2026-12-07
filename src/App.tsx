import { lazy, Suspense, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import { FlameDefs } from './components/Photo';
import { useRoute } from './lib/router';
import { useCart } from './lib/cart';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import { About, Contact, Account } from './pages/Info';

const Checkout = lazy(() => import('./pages/Checkout'));
const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  const [route, key] = useRoute();
  const { toast } = useCart();

  useEffect(() => {
    const h = location.hash.slice(1);
    if (h === 'categories' || h === 'categories-section') {
      requestAnimationFrame(() => document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth' }));
    } else scrollTo({ top: 0 });
  }, [key]);

  let page;
  switch (route.name) {
    case 'home': page = <Home />; break;
    case 'shop': page = <Shop category={route.category} offers={route.offers} q={route.q} />; break;
    case 'wishlist': page = <Shop wishlistOnly />; break;
    case 'product': page = <ProductPage id={route.id} />; break;
    case 'checkout': page = <Checkout />; break;
    case 'admin': page = <Admin />; break;
    case 'about': page = <About />; break;
    case 'contact': page = <Contact />; break;
    case 'account': page = <Account />; break;
  }

  return (
    <>
      <FlameDefs />
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>تخطَّ إلى المحتوى</a>
      <Header route={route} />
      <main id="main" tabIndex={-1} key={route.name + (route.name === 'product' ? route.id : '')} className="page-enter">
        <Suspense fallback={<div className="section container center muted">جارٍ التحميل…</div>}>{page}</Suspense>
      </main>
      <Footer />
      <CartDrawer />
      <div className={`toast ${toast ? 'is-on' : ''}`} role="status" aria-live="polite">{toast && <>✓ {toast}</>}</div>
    </>
  );
}
