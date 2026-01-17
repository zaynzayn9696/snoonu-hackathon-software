import { useState } from 'react';
import { X, Minus, Plus, Heart, Star, ShoppingCart, Clock, Truck } from 'lucide-react';
import './ProductModal.css';

export default function ProductModal({ product, isOpen, onClose, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  if (!isOpen || !product) return null;

  const handleAddToCart = () => {
    onAddToCart?.(product, quantity);
    onClose();
  };

  return (
    <>
      <div className="product-modal-overlay" onClick={onClose} />
      
      <div className="product-modal">
        <button className="product-modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="product-modal-content">
          {/* Image Section */}
          <div className="product-modal-image-section">
            <div className="product-modal-image-container">
              <img src={product.image} alt={product.name} className="product-modal-image" />
              {product.discount > 0 && (
                <div className="product-modal-discount">-{product.discount}%</div>
              )}
            </div>
            <button className="product-modal-favorite">
              <Heart size={20} />
            </button>
          </div>

          {/* Details Section */}
          <div className="product-modal-details">
            <div className="product-modal-store">{product.store}</div>
            <h2 className="product-modal-name">{product.name}</h2>
            
            <div className="product-modal-rating">
              <div className="product-modal-rating-badge">
                <Star size={14} />
                <span>{product.rating}</span>
              </div>
              <span className="product-modal-reviews">{product.reviews} reviews</span>
            </div>

            <div className="product-modal-price-row">
              <span className="product-modal-price">{product.price} QR</span>
              {product.originalPrice > product.price && (
                <span className="product-modal-original">{product.originalPrice} QR</span>
              )}
            </div>

            <div className="product-modal-info">
              <div className="product-modal-info-item">
                <Clock size={18} />
                <span>Delivery in 20-30 mins</span>
              </div>
              <div className="product-modal-info-item">
                <Truck size={18} />
                <span>Free delivery over 50 QR</span>
              </div>
            </div>

            <div className="product-modal-description">
              <h4>Description</h4>
              <p>High quality product from {product.store}. Perfect for your everyday needs. Fresh and delivered right to your doorstep.</p>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="product-modal-actions">
              <div className="product-modal-quantity">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                  <Minus size={18} />
                </button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)}>
                  <Plus size={18} />
                </button>
              </div>
              
              <button className="product-modal-add-btn" onClick={handleAddToCart}>
                <ShoppingCart size={20} />
                <span>Add to Cart</span>
                <span className="product-modal-total">{product.price * quantity} QR</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
