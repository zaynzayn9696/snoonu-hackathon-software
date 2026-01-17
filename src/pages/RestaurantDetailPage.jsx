import { useState } from 'react';
import { ArrowLeft, Star, Heart, Clock, Truck, MapPin, Phone, Plus, Minus, ShoppingCart } from 'lucide-react';
import './RestaurantDetailPage.css';

const menuCategories = [
  { id: 1, name: 'Popular', items: [
    { id: 101, name: 'Signature Burger', description: 'Juicy beef patty with special sauce, lettuce, tomato', price: 38, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200' },
    { id: 102, name: 'Crispy Chicken', description: 'Golden fried chicken with herbs and spices', price: 32, image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=200' },
    { id: 103, name: 'Loaded Fries', description: 'Crispy fries with cheese, bacon and jalapeños', price: 24, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200' },
  ]},
  { id: 2, name: 'Burgers', items: [
    { id: 201, name: 'Classic Cheeseburger', description: 'Beef, cheddar cheese, pickles, onions', price: 32, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200' },
    { id: 202, name: 'Double Stack', description: 'Two beef patties, double cheese, special sauce', price: 45, image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=200' },
    { id: 203, name: 'Veggie Burger', description: 'Plant-based patty with fresh vegetables', price: 35, image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=200' },
  ]},
  { id: 3, name: 'Sides', items: [
    { id: 301, name: 'French Fries', description: 'Crispy golden fries', price: 12, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200' },
    { id: 302, name: 'Onion Rings', description: 'Crispy battered onion rings', price: 15, image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=200' },
    { id: 303, name: 'Coleslaw', description: 'Fresh creamy coleslaw', price: 8, image: 'https://images.unsplash.com/photo-1625938145744-e380515399bf?w=200' },
  ]},
  { id: 4, name: 'Drinks', items: [
    { id: 401, name: 'Fresh Lemonade', description: 'Freshly squeezed with mint', price: 14, image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200' },
    { id: 402, name: 'Iced Tea', description: 'Refreshing iced tea', price: 10, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=200' },
    { id: 403, name: 'Milkshake', description: 'Creamy vanilla milkshake', price: 18, image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=200' },
  ]},
];

export default function RestaurantDetailPage({ restaurant, onClose, onAddToCart, user, isAuthenticated }) {
  const [activeCategory, setActiveCategory] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [cart, setCart] = useState({});

  const addToLocalCart = (item) => {
    setCart(prev => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1
    }));
  };

  const removeFromLocalCart = (item) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[item.id] > 1) {
        newCart[item.id]--;
      } else {
        delete newCart[item.id];
      }
      return newCart;
    });
  };

  const getCartTotal = () => {
    let total = 0;
    menuCategories.forEach(cat => {
      cat.items.forEach(item => {
        if (cart[item.id]) {
          total += item.price * cart[item.id];
        }
      });
    });
    return total;
  };

  const getCartCount = () => {
    return Object.values(cart).reduce((a, b) => a + b, 0);
  };

  return (
    <div className="restaurant-detail-page full-page">
      <div className="restaurant-detail-container">
        {/* Hero */}
        <div className="restaurant-hero" style={{ backgroundImage: `url(${restaurant.image})` }}>
          <div className="restaurant-hero-overlay">
            <button className="restaurant-back-btn" onClick={onClose}>
              <ArrowLeft size={20} />
            </button>
            <button 
              className={`restaurant-fav-btn ${isFavorite ? 'active' : ''}`}
              onClick={() => setIsFavorite(!isFavorite)}
            >
              <Heart size={20} fill={isFavorite ? '#E31837' : 'none'} />
            </button>
          </div>
        </div>

        {/* Info Card */}
        <div className="restaurant-info-card">
          <div className="restaurant-info-header">
            <h1>{restaurant.name}</h1>
            <div className="restaurant-rating-badge">
              <Star size={16} fill="#fbbf24" color="#fbbf24" />
              <span>{restaurant.rating}</span>
              <span className="restaurant-reviews">({restaurant.reviews})</span>
            </div>
          </div>
          
          <p className="restaurant-categories-text">{restaurant.categories?.join(' • ')}</p>
          
          <div className="restaurant-meta">
            <div className="restaurant-meta-item">
              <Clock size={16} />
              <span>{restaurant.deliveryTime} min</span>
            </div>
            <div className="restaurant-meta-item">
              <Truck size={16} />
              <span>{restaurant.deliveryFee === 0 ? 'Free delivery' : `${restaurant.deliveryFee} QR delivery`}</span>
            </div>
            <div className="restaurant-meta-item">
              <MapPin size={16} />
              <span>2.5 km away</span>
            </div>
          </div>

          {restaurant.promo && (
            <div className="restaurant-promo-banner" style={{ background: restaurant.promoColor }}>
              {restaurant.promo}
            </div>
          )}
        </div>

        {/* Menu */}
        <div className="restaurant-menu">
          <div className="menu-categories">
            {menuCategories.map(cat => (
              <button 
                key={cat.id}
                className={`menu-category-btn ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="menu-items">
            {menuCategories.find(c => c.id === activeCategory)?.items.map(item => (
              <div key={item.id} className="menu-item">
                <img src={item.image} alt={item.name} className="menu-item-img" />
                <div className="menu-item-info">
                  <h4>{item.name}</h4>
                  <p>{item.description}</p>
                  <span className="menu-item-price">{item.price} QR</span>
                </div>
                <div className="menu-item-actions">
                  {cart[item.id] ? (
                    <div className="menu-item-qty">
                      <button onClick={() => removeFromLocalCart(item)}><Minus size={16} /></button>
                      <span>{cart[item.id]}</span>
                      <button onClick={() => addToLocalCart(item)}><Plus size={16} /></button>
                    </div>
                  ) : (
                    <button className="menu-item-add" onClick={() => addToLocalCart(item)}>
                      <Plus size={18} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Cart */}
        {getCartCount() > 0 && (
          <div className="restaurant-floating-cart">
            <div className="floating-cart-info">
              <ShoppingCart size={20} />
              <span>{getCartCount()} items</span>
            </div>
            <button className="floating-cart-btn">
              View Cart - {getCartTotal()} QR
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
