import { useState } from 'react';
import { ArrowLeft, Star, Heart, ShoppingCart, Minus, Plus, Truck, Shield, RotateCcw, Share2 } from 'lucide-react';
import { products } from '../data/staticData';
import './ProductDetailPage.css';

export default function ProductDetailPage({ product, onClose, onAddToCart, user, isAuthenticated }) {
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const relatedProducts = products.filter(p => p.id !== product.id).slice(0, 4);

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
  };

  return (
    <div className="product-detail-page full-page">
      <div className="product-detail-container">
        {/* Header */}
        <div className="product-detail-header">
          <button className="product-back-btn" onClick={onClose}>
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <div className="product-header-actions">
            <button className="product-share-btn"><Share2 size={20} /></button>
            <button 
              className={`product-fav-btn ${isFavorite ? 'active' : ''}`}
              onClick={() => setIsFavorite(!isFavorite)}
            >
              <Heart size={20} fill={isFavorite ? '#E31837' : 'none'} />
            </button>
          </div>
        </div>

        <div className="product-detail-content">
          {/* Image Gallery */}
          <div className="product-gallery">
            <div className="product-main-image">
              <img src={product.image} alt={product.name} />
              {product.discount > 0 && (
                <span className="product-discount-badge">-{product.discount}%</span>
              )}
            </div>
            <div className="product-thumbnails">
              {[product.image, product.image, product.image].map((img, idx) => (
                <button 
                  key={idx} 
                  className={`product-thumb ${activeImage === idx ? 'active' : ''}`}
                  onClick={() => setActiveImage(idx)}
                >
                  <img src={img} alt="" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="product-info">
            <div className="product-store-badge">{product.store}</div>
            <h1 className="product-title">{product.name}</h1>
            
            <div className="product-rating">
              <Star size={18} fill="#fbbf24" color="#fbbf24" />
              <span className="product-rating-value">{product.rating}</span>
              <span className="product-rating-count">({product.reviews} reviews)</span>
            </div>

            <div className="product-price-section">
              <span className="product-current-price">{product.price} QR</span>
              {product.originalPrice > product.price && (
                <span className="product-original-price">{product.originalPrice} QR</span>
              )}
            </div>

            <p className="product-description">
              Premium quality product from {product.store}. This item comes with full manufacturer warranty 
              and is eligible for fast delivery across Qatar. Experience the best quality at competitive prices.
            </p>

            {/* Features */}
            <div className="product-features">
              <div className="product-feature">
                <Truck size={20} />
                <div>
                  <strong>Fast Delivery</strong>
                  <span>2-4 business days</span>
                </div>
              </div>
              <div className="product-feature">
                <Shield size={20} />
                <div>
                  <strong>Warranty</strong>
                  <span>1 Year included</span>
                </div>
              </div>
              <div className="product-feature">
                <RotateCcw size={20} />
                <div>
                  <strong>Returns</strong>
                  <span>14 days free returns</span>
                </div>
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="product-actions">
              <div className="product-quantity">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={18} /></button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)}><Plus size={18} /></button>
              </div>
              <button className="product-add-cart" onClick={handleAddToCart}>
                <ShoppingCart size={20} />
                Add to Cart - {product.price * quantity} QR
              </button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <div className="product-related">
          <h2>You May Also Like</h2>
          <div className="product-related-grid">
            {relatedProducts.map(p => (
              <div key={p.id} className="related-product-card">
                <img src={p.image} alt={p.name} />
                <h4>{p.name}</h4>
                <span className="related-price">{p.price} QR</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
