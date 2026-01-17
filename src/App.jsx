import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useParams, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PageLoader from './components/PageLoader';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import FavoritesPage from './pages/FavoritesPage';
import SettingsPage from './pages/SettingsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import RestaurantDetailPage from './pages/RestaurantDetailPage';
import BrandDetailPage from './pages/BrandDetailPage';
import PartnerPage from './pages/PartnerPage';
import DispatchDashboard from './pages/DispatchDashboard';
import RiskAwareDashboard from './pages/RiskAwareDashboard';
import OpsOrchestratorDashboard from './pages/OpsOrchestratorDashboard';
import CourierDemoPage from './pages/CourierDemoPage';
import RestaurantDemoPage from './pages/RestaurantDemoPage';
import LiveSimulation from './pages/LiveSimulation';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HeroSection from './components/HeroSection';
import ProductGrid from './components/ProductGrid';
import RestaurantsSection from './components/RestaurantsSection';
import GrocerySection from './components/GrocerySection';
import BrandsSection from './components/BrandsSection';
import CartPanel from './components/CartPanel';
import Footer from './components/Footer';
import SnoonuAI from './components/ai/SnoonuAI';
import ScrollToTop from './components/ScrollToTop';
import CheckoutModal from './components/CheckoutModal';
import SmartBatching from './components/SmartBatching';

function AppContent() {
  const navigate = useNavigate();
  const { isAuthenticated, loading, user, relationship } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAuthPage, setShowAuthPage] = useState(false);
  const [cartItems, setCartItems] = useState(() => {
    // Load cart from localStorage on init
    const savedCart = localStorage.getItem('snoonu_cart');
    if (savedCart) {
      try {
        return JSON.parse(savedCart);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [activeUserPage, setActiveUserPage] = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [activeSection, setActiveSection] = useState('market');
  const [showSmartBatching, setShowSmartBatching] = useState(false);
  const [activeFilter, setActiveFilter] = useState('for-you');
  const [isScrollingProgrammatically, setIsScrollingProgrammatically] = useState(false);

  // Navigation handlers that change URL
  const handleProductClick = (product) => {
    setSelectedProduct(product);
    navigate(`/product/${product.id}`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleBrandClick = (brand) => {
    setSelectedBrand(brand);
    navigate(`/brand/${brand.id}`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleRestaurantClick = (restaurant) => {
    setSelectedRestaurant(restaurant);
    navigate(`/restaurant/${restaurant.id}`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleCloseDetail = () => {
    setSelectedProduct(null);
    setSelectedBrand(null);
    setSelectedRestaurant(null);
    navigate('/');
  };

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('snoonu_cart', JSON.stringify(cartItems));
    console.log('💾 Cart saved to localStorage:', cartItems.length, 'items');
  }, [cartItems]);

  // Track active section on scroll (disabled during programmatic scrolling)
  useEffect(() => {
    const handleScroll = () => {
      if (isScrollingProgrammatically) return;
      
      const sections = ['market', 'brands', 'grocery', 'restaurants'];
      const scrollPos = window.scrollY + 200;
      
      for (const section of sections) {
        const element = document.getElementById(`section-${section}`);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPos >= offsetTop && scrollPos < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isScrollingProgrammatically]);

  // Handler for nav click with scroll lock
  const handleNavClick = (section) => {
    setActiveSection(section);
    setIsScrollingProgrammatically(true);
    
    const element = document.getElementById(`section-${section}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    // Re-enable scroll detection after animation completes
    setTimeout(() => {
      setIsScrollingProgrammatically(false);
    }, 800);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product, quantity = 1) => {
    console.log('🛒 APP.JSX handleAddToCart CALLED with:', JSON.stringify(product));
    
    if (!product || !product.name) {
      console.error('❌ Invalid product passed to handleAddToCart:', product);
      return;
    }
    
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      let newCart;
      if (existing) {
        newCart = prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      } else {
        newCart = [...prev, { ...product, quantity }];
      }
      console.log('✅ APP.JSX Cart updated. New cart:', JSON.stringify(newCart));
      return newCart;
    });
    
    // Show smart batching modal randomly (30% chance) when cart has items
    if (cartItems.length >= 1 && Math.random() < 0.3) {
      setTimeout(() => setShowSmartBatching(true), 1000);
    }
  };

  const handleRemoveFromCart = (productIdOrName) => {
    console.log('🗑️ APP.JSX handleRemoveFromCart:', productIdOrName);
    setCartItems(prev => prev.filter(item => 
      item.id !== productIdOrName && 
      !item.name.toLowerCase().includes(productIdOrName.toLowerCase())
    ));
  };

  const handleUpdateQuantity = (productIdOrName, quantity) => {
    console.log('🔢 APP.JSX handleUpdateQuantity:', productIdOrName, 'to', quantity);
    if (quantity <= 0) {
      handleRemoveFromCart(productIdOrName);
    } else {
      setCartItems(prev => prev.map(item => {
        if (item.id === productIdOrName || item.name.toLowerCase().includes(productIdOrName.toLowerCase())) {
          return { ...item, quantity };
        }
        return item;
      }));
    }
  };

  const handleClearCart = () => {
    console.log('🗑️ APP.JSX handleClearCart');
    setCartItems([]);
  };

  const handleLoginClick = () => setShowAuthPage(true);

  if (loading) {
    return <PageLoader />;
  }

  // Show full Auth Page when requested (not modal)
  if (showAuthPage && !isAuthenticated) {
    return <AuthPage onClose={() => setShowAuthPage(false)} isModal={false} />;
  }

  // Get current context for AI
  const currentContext = selectedProduct 
    ? { type: 'product', data: selectedProduct }
    : selectedBrand 
    ? { type: 'brand', data: selectedBrand }
    : selectedRestaurant 
    ? { type: 'restaurant', data: selectedRestaurant }
    : null;

  return (
    <div className="min-h-screen bg-white">
      {/* Stunning Page Loader */}
      <PageLoader />
      {/* Auth Modal - Only when triggered */}
      {showAuthModal && !isAuthenticated && (
        <AuthPage onClose={() => setShowAuthModal(false)} isModal={true} />
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <CheckoutModal 
          cartItems={cartItems}
          onClose={() => setShowCheckout(false)}
          onSuccess={() => {
            setCartItems([]);
            setShowCheckout(false);
            setIsCartOpen(false);
          }}
          isAuthenticated={isAuthenticated}
          user={user}
          onLoginRequired={() => {
            setShowCheckout(false);
            setShowAuthModal(true);
          }}
        />
      )}

      {/* User Pages */}
      {activeUserPage === 'profile' && (
        <ProfilePage user={user} onClose={() => setActiveUserPage(null)} />
      )}
      {activeUserPage === 'orders' && (
        <OrderHistoryPage onClose={() => setActiveUserPage(null)} />
      )}
      {activeUserPage === 'favorites' && (
        <FavoritesPage onClose={() => setActiveUserPage(null)} onAddToCart={handleAddToCart} />
      )}
      {activeUserPage === 'settings' && (
        <SettingsPage onClose={() => setActiveUserPage(null)} />
      )}

      {/* Header - Always visible */}
      <Header 
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
        onMenuClick={() => setIsSidebarOpen(true)}
        user={user}
        isAuthenticated={isAuthenticated}
        onLoginClick={handleLoginClick}
        onUserMenuClick={setActiveUserPage}
        onProductClick={handleProductClick}
        onRestaurantClick={handleRestaurantClick}
        activeSection={activeSection}
        onNavigate={handleNavClick}
      />

      {/* Sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Cart Panel */}
      <CartPanel 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={() => {
          setIsCartOpen(false);
          setShowCheckout(true);
        }}
      />

      {/* Main Content - Show detail pages OR home content */}
      {selectedProduct ? (
        <main className="detail-page-content">
          <ProductDetailPage 
            product={selectedProduct}
            onClose={handleCloseDetail}
            onAddToCart={handleAddToCart}
            user={user}
            isAuthenticated={isAuthenticated}
          />
        </main>
      ) : selectedBrand ? (
        <main className="detail-page-content">
          <BrandDetailPage 
            brand={selectedBrand}
            onClose={handleCloseDetail}
            onAddToCart={handleAddToCart}
            onProductClick={handleProductClick}
            user={user}
            isAuthenticated={isAuthenticated}
          />
        </main>
      ) : selectedRestaurant ? (
        <main className="detail-page-content">
          <RestaurantDetailPage 
            restaurant={selectedRestaurant}
            onClose={handleCloseDetail}
            onAddToCart={handleAddToCart}
            user={user}
            isAuthenticated={isAuthenticated}
          />
        </main>
      ) : (
        <>
          <main>
            {/* Hero Section with Banners */}
            <HeroSection onFilterChange={setActiveFilter} />

            {/* Product Grid - Market Items */}
            <section id="section-market">
              <ProductGrid 
                title="Trending Products" 
                onAddToCart={handleAddToCart}
                onProductClick={handleProductClick}
                activeFilter={activeFilter}
              />
            </section>

            {/* Brands Section */}
            <section id="section-brands">
              <BrandsSection onBrandClick={handleBrandClick} />
            </section>

            {/* Grocery Section */}
            <section id="section-grocery">
              <GrocerySection onProductClick={handleProductClick} onAddToCart={handleAddToCart} />
            </section>

            {/* Restaurants Section */}
            <section id="section-restaurants">
              <RestaurantsSection onRestaurantClick={handleRestaurantClick} />
            </section>
          </main>

          {/* Footer - Only on home */}
          <Footer />
        </>
      )}

      {/* Snoonu AI Assistant - Only show when logged in */}
      {isAuthenticated && (
        <SnoonuAI 
          user={user} 
          relationship={relationship} 
          currentContext={currentContext}
          onAddToCart={handleAddToCart}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onUpdateQuantity={handleUpdateQuantity}
        />
      )}

      {/* Scroll to Top */}
      <ScrollToTop />

      {/* Smart Delivery Batching Modal */}
      <SmartBatching 
        isVisible={showSmartBatching}
        onAccept={() => {
          setShowSmartBatching(false);
        }}
        onDismiss={() => setShowSmartBatching(false)}
      />
    </div>
  );
}

function DispatchPage() {
  const navigate = useNavigate();
  return <DispatchDashboard onClose={() => navigate('/')} />;
}

function RiskDashboardPage() {
  const navigate = useNavigate();
  return <RiskAwareDashboard onClose={() => navigate('/')} />;
}

function OpsOrchestratorPage() {
  const navigate = useNavigate();
  return <OpsOrchestratorDashboard onClose={() => navigate('/')} />;
}

function CourierDemoWrapper() {
  return <CourierDemoPage />;
}

function RestaurantDemoWrapper() {
  return <RestaurantDemoPage />;
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/partner/:vendorId" element={<PartnerPage />} />
        <Route path="/dispatch" element={<DispatchPage />} />
        <Route path="/risk-dispatch" element={<RiskDashboardPage />} />
        <Route path="/ops-orchestrator" element={<OpsOrchestratorPage />} />
        <Route path="/courier-demo" element={<CourierDemoWrapper />} />
        <Route path="/restaurant-demo" element={<RestaurantDemoWrapper />} />
        <Route path="/live-simulation" element={<LiveSimulation />} />
        <Route path="/*" element={<AppContent />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
