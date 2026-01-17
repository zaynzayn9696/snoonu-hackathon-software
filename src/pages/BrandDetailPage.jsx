import { useState } from 'react';
import { ArrowLeft, Star, Clock, MapPin, Heart, Share2, ChevronRight } from 'lucide-react';
import { products } from '../data/staticData';
import ProductCard from '../components/ProductCard';
import './BrandDetailPage.css';

export default function BrandDetailPage({ brand, onClose, onAddToCart, onProductClick, user, isAuthenticated }) {
  const [isFavorite, setIsFavorite] = useState(false);

  // Get products for this brand (simulated)
  const brandProducts = products.slice(0, 6);

  return (
    <div className="brand-detail-page full-page">
      <div className="brand-detail-container">
        {/* Header */}
        <div className="brand-detail-header">
          <button className="brand-back-btn" onClick={onClose}>
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <div className="brand-header-actions">
            <button className="brand-share-btn"><Share2 size={20} /></button>
            <button 
              className={`brand-fav-btn ${isFavorite ? 'active' : ''}`}
              onClick={() => setIsFavorite(!isFavorite)}
            >
              <Heart size={20} fill={isFavorite ? '#E31837' : 'none'} />
            </button>
          </div>
        </div>

        {/* Brand Hero */}
        <div className="brand-hero">
          <div className="brand-hero-image">
            {brand.image ? (
              <img src={brand.image} alt={brand.name} />
            ) : (
              <div className="brand-hero-logo">{brand.logo}</div>
            )}
          </div>
          <div className="brand-hero-info">
            <h1 className="brand-hero-name">{brand.name}</h1>
            <div className="brand-hero-meta">
              <span className="brand-meta-item">
                <Star size={16} fill="#fbbf24" color="#fbbf24" />
                4.8 (2.5k reviews)
              </span>
              <span className="brand-meta-item">
                <Clock size={16} />
                {brand.time}
              </span>
              <span className="brand-meta-item">
                <MapPin size={16} />
                Multiple locations
              </span>
            </div>
            <p className="brand-hero-desc">
              Discover premium products from {brand.name}. We offer the best quality items with fast delivery across Qatar.
            </p>
          </div>
        </div>

        {/* Categories */}
        <div className="brand-categories">
          <button className="brand-category active">All Products</button>
          <button className="brand-category">Best Sellers</button>
          <button className="brand-category">New Arrivals</button>
          <button className="brand-category">On Sale</button>
        </div>

        {/* Products Grid */}
        <div className="brand-products-section">
          <div className="brand-products-header">
            <h2>Products from {brand.name}</h2>
            <button className="brand-view-all">
              View All <ChevronRight size={18} />
            </button>
          </div>
          <div className="brand-products-grid">
            {brandProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onProductClick={onProductClick}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
