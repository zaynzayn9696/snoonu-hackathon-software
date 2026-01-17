import { useState } from 'react';
import { Plus, Heart, ShoppingBasket, ChevronRight } from 'lucide-react';
import { groceryItems } from '../data/staticData';
import './GrocerySection.css';

export default function GrocerySection({ onAddToCart, onProductClick }) {
  const [favorites, setFavorites] = useState([]);

  const toggleFavorite = (e, itemId) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };

  const handleAddToCart = (e, item) => {
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: 1
      });
    }
  };
  return (
    <section id="grocery" className="grocery-section">
      <div className="grocery-container">
        <div className="grocery-header">
          <div className="grocery-title-group">
            <div className="grocery-icon">
              <ShoppingBasket size={24} />
            </div>
            <div className="grocery-title-text">
              <h2>Grocery Essentials</h2>
              <p>Fresh groceries delivered to your door</p>
            </div>
          </div>
          <button className="grocery-view-all">
            View All
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="grocery-grid">
          {groceryItems.map((item) => (
            <div key={item.id} className="grocery-card" onClick={() => onProductClick?.(item)}>
              <button 
                className={`grocery-favorite ${favorites.includes(item.id) ? 'active' : ''}`}
                onClick={(e) => toggleFavorite(e, item.id)}
              >
                <Heart size={16} fill={favorites.includes(item.id) ? '#E31837' : 'none'} />
              </button>

              <div className="grocery-image">
                <img src={item.image} alt={item.name} />
              </div>

              <div className="grocery-price-row">
                <span className="grocery-price">{item.price} QR</span>
                {item.originalPrice > item.price && (
                  <span className="grocery-original-price">{item.originalPrice} QR</span>
                )}
              </div>
              
              <h3 className="grocery-name">{item.name}</h3>
              <p className="grocery-unit">{item.unit}</p>

              <button className="grocery-add-btn" onClick={(e) => handleAddToCart(e, item)}>
                <Plus size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
