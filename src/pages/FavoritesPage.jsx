import { Heart, ShoppingCart } from 'lucide-react';
import './UserPages.css';

const mockFavorites = [
  { id: 1, name: 'Big Mac Meal', restaurant: "McDonald's", price: 42, image: '🍔' },
  { id: 2, name: 'Chicken Biryani', restaurant: 'Spice Village', price: 35, image: '🍛' },
  { id: 3, name: 'Cappuccino', restaurant: 'Starbucks', price: 22, image: '☕' },
];

export default function FavoritesPage({ onClose, onAddToCart }) {
  return (
    <div className="user-page-overlay" onClick={onClose}>
      <div className="user-page-modal" onClick={e => e.stopPropagation()}>
        <div className="user-page-header">
          <h2>My Favorites</h2>
          <button className="user-page-close" onClick={onClose}>&times;</button>
        </div>
        
        <div className="user-page-content">
          {mockFavorites.length === 0 ? (
            <div className="empty-state">
              <Heart size={48} />
              <h3>No favorites yet</h3>
              <p>Items you love will appear here</p>
            </div>
          ) : (
            <div className="favorites-grid">
              {mockFavorites.map(item => (
                <div key={item.id} className="favorite-card">
                  <div className="favorite-image">{item.image}</div>
                  <div className="favorite-info">
                    <h4>{item.name}</h4>
                    <p>{item.restaurant}</p>
                    <span className="favorite-price">{item.price} QR</span>
                  </div>
                  <div className="favorite-actions">
                    <button className="favorite-remove"><Heart size={16} fill="#E31837" /></button>
                    <button className="favorite-add" onClick={() => onAddToCart?.(item)}>
                      <ShoppingCart size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
