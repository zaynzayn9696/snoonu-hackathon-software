import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Menu, ChevronDown, ShoppingCart, Bell, User, LogOut, Settings, Heart, Clock, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { products, restaurants } from '../data/staticData';
import snoonuLogo from '../assets/logo.svg';
import './Header.css';

export default function Header({ cartCount = 0, onCartClick, onMenuClick, user, isAuthenticated, onLoginClick, onNavigate, activeSection = 'market', onUserMenuClick, onProductClick, onRestaurantClick }) {
  const { logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showLocation, setShowLocation] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState({ products: [], restaurants: [] });
  const locationRef = useRef(null);
  const userRef = useRef(null);
  const searchRef = useRef(null);

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults({ products: [], restaurants: [] });
      setShowSearch(false);
      return;
    }
    
    const query = searchQuery.toLowerCase();
    const matchedProducts = products.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.store?.toLowerCase().includes(query)
    ).slice(0, 5);
    
    const matchedRestaurants = restaurants.filter(r => 
      r.name.toLowerCase().includes(query) || 
      r.categories?.some(c => c.toLowerCase().includes(query))
    ).slice(0, 3);
    
    setSearchResults({ products: matchedProducts, restaurants: matchedRestaurants });
    setShowSearch(matchedProducts.length > 0 || matchedRestaurants.length > 0);
  }, [searchQuery]);

  const handleNavClick = (section) => {
    if (onNavigate) onNavigate(section);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (locationRef.current && !locationRef.current.contains(e.target)) setShowLocation(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUser(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchItemClick = (item, type) => {
    setSearchQuery('');
    setShowSearch(false);
    if (type === 'product' && onProductClick) {
      onProductClick(item);
    } else if (type === 'restaurant' && onRestaurantClick) {
      onRestaurantClick(item);
    }
  };

  return (
    <header className="header">
      <div className="header-container">
        <a href="/" className="header-logo">
          <img src={snoonuLogo} alt="Snoonu" className="header-logo-img" />
        </a>

        <button onClick={onMenuClick} className="header-catalog">
          <Menu size={18} />
          <span>Catalog</span>
          <ChevronDown size={16} />
        </button>

        <div className="header-search" ref={searchRef}>
          <input 
            type="text" 
            placeholder="Search products, restaurants, stores..." 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            className="header-search-input" 
            onFocus={() => searchQuery.length >= 2 && setShowSearch(true)}
          />
          <Search size={18} className="header-search-icon" />
          
          {/* Search Results Dropdown */}
          {showSearch && (searchResults.products.length > 0 || searchResults.restaurants.length > 0) && (
            <div className="search-dropdown">
              {searchResults.products.length > 0 && (
                <div className="search-section">
                  <h4>Products</h4>
                  {searchResults.products.map(product => (
                    <div key={product.id} className="search-item" onClick={() => handleSearchItemClick(product, 'product')}>
                      <img src={product.image} alt={product.name} className="search-item-img" />
                      <div className="search-item-info">
                        <span className="search-item-name">{product.name}</span>
                        <span className="search-item-price">{product.price} QR</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {searchResults.restaurants.length > 0 && (
                <div className="search-section">
                  <h4>Restaurants</h4>
                  {searchResults.restaurants.map(restaurant => (
                    <div key={restaurant.id} className="search-item" onClick={() => handleSearchItemClick(restaurant, 'restaurant')}>
                      <img src={restaurant.image} alt={restaurant.name} className="search-item-img" />
                      <div className="search-item-info">
                        <span className="search-item-name">{restaurant.name}</span>
                        <span className="search-item-meta">{restaurant.deliveryTime} min • {restaurant.categories?.[0]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Location Dropdown - Compact Design */}
        <div className="header-dropdown-wrapper" ref={locationRef}>
          <button className="header-location-compact" onClick={() => setShowLocation(!showLocation)}>
            <MapPin size={16} />
            <span>Doha</span>
            <ChevronDown size={14} />
          </button>
          {showLocation && (
            <div className="header-dropdown location-dropdown">
              <div className="dropdown-header">
                <h4>Delivery Address</h4>
                <button onClick={() => setShowLocation(false)}><X size={16} /></button>
              </div>
              <div className="dropdown-content">
                <div className="location-current">
                  <MapPin size={18} />
                  <div>
                    <p className="location-name">Home</p>
                    <p className="location-address">West Bay, Doha, Qatar</p>
                  </div>
                </div>
                <div className="location-item">
                  <MapPin size={18} />
                  <div>
                    <p className="location-name">Office</p>
                    <p className="location-address">Al Sadd, Doha, Qatar</p>
                  </div>
                </div>
                <button className="location-add">+ Add New Address</button>
              </div>
            </div>
          )}
        </div>

        <nav className="header-nav">
          <button className={`header-nav-link ${activeSection === 'market' ? 'active' : ''}`} onClick={() => handleNavClick('market')}>Market</button>
          <button className={`header-nav-link ${activeSection === 'restaurants' ? 'active' : ''}`} onClick={() => handleNavClick('restaurants')}>Restaurants</button>
          <button className={`header-nav-link ${activeSection === 'grocery' ? 'active' : ''}`} onClick={() => handleNavClick('grocery')}>Grocery</button>
          <button className={`header-nav-link ${activeSection === 'brands' ? 'active' : ''}`} onClick={() => handleNavClick('brands')}>Brands</button>
        </nav>

        <div className="header-actions">
          <button className="header-icon-btn cart" onClick={onCartClick}>
            <ShoppingCart size={20} />
            {cartCount > 0 && <span className="header-cart-badge">{cartCount}</span>}
          </button>

          {isAuthenticated ? (
            /* User Dropdown - When logged in */
            <div className="header-dropdown-wrapper" ref={userRef}>
              <button className="header-avatar" onClick={() => setShowUser(!showUser)}>{user?.name?.charAt(0) || 'U'}</button>
              {showUser && (
                <div className="header-dropdown user-dropdown">
                  <div className="user-dropdown-header">
                    <div className="user-avatar-large">{user?.name?.charAt(0) || 'U'}</div>
                    <div>
                      <p className="user-name">{user?.name || 'User'}</p>
                      <p className="user-email">{user?.email || ''}</p>
                    </div>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button onClick={() => { setShowUser(false); onUserMenuClick?.('profile'); }} className="dropdown-item"><User size={18} /> My Profile</button>
                  <button onClick={() => { setShowUser(false); onUserMenuClick?.('orders'); }} className="dropdown-item"><Clock size={18} /> Order History</button>
                  <button onClick={() => { setShowUser(false); onUserMenuClick?.('favorites'); }} className="dropdown-item"><Heart size={18} /> Favorites</button>
                  <button onClick={() => { setShowUser(false); onUserMenuClick?.('settings'); }} className="dropdown-item"><Settings size={18} /> Settings</button>
                  <div className="dropdown-divider"></div>
                  <button onClick={logout} className="dropdown-item logout"><LogOut size={18} /> Sign Out</button>
                </div>
              )}
            </div>
          ) : (
            /* Login Button - When not logged in */
            <button className="header-login-btn" onClick={onLoginClick}>
              <User size={18} />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
