import { useState } from 'react';
import { Heart, Plus, Star, ShoppingCart, Check } from 'lucide-react';
import './ProductCard.css';

export default function ProductCard({ product, onAddToCart, onProductClick }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const handleCardClick = () => {
    if (onProductClick) {
      onProductClick(product);
    }
  };

  const toggleFavorite = (e) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <div className="product-card" onClick={handleCardClick}>
      <button 
        className={`product-favorite ${isFavorite ? 'active' : ''}`} 
        onClick={toggleFavorite}
      >
        <Heart size={18} fill={isFavorite ? '#E31837' : 'none'} />
      </button>

      <div className="product-image-container">
        <img src={product.image} alt={product.name} className="product-image" />
        {product.discount > 0 && (
          <div className="product-discount">-{product.discount}%</div>
        )}
      </div>

      <div className="product-content">
        <div className="product-price-row">
          <span className="product-price">{product.price} QR</span>
          {product.originalPrice > product.price && (
            <span className="product-original-price">{product.originalPrice} QR</span>
          )}
        </div>

        <h3 className="product-name">{product.name}</h3>

        <div className="product-rating">
          <div className="product-rating-badge">
            <Star size={12} />
            <span className="product-rating-value">{product.rating}</span>
          </div>
          <span className="product-reviews">({product.reviews})</span>
        </div>

        <p className="product-store">{product.store}</p>

        <button 
          className={`product-add-btn ${isAdded ? 'added' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            if (!isAdded) {
              onAddToCart?.(product);
              setIsAdded(true);
              setTimeout(() => setIsAdded(false), 2000);
            }
          }}
        >
          {isAdded ? (
            <>
              <Check size={18} />
              <span>Added!</span>
            </>
          ) : (
            <>
              <ShoppingCart size={18} />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
