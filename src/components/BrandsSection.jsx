import { ChevronLeft, ChevronRight, Heart, Clock } from 'lucide-react';
import { favoriteBrands } from '../data/staticData';
import './BrandsSection.css';

export default function BrandsSection({ onBrandClick }) {
  return (
    <section className="brands-section">
      <div className="brands-container">
        <div className="brands-header">
          <div className="brands-title-group">
            <div className="brands-icon">
              <Heart size={24} />
            </div>
            <h2 className="brands-title">Favourite Brands</h2>
          </div>
          <button className="brands-view-all">
            View All
            <ChevronRight size={18} />
          </button>
        </div>
        
        <div className="brands-scroll-container">
          <button className="brands-scroll-btn prev">
            <ChevronLeft size={20} />
          </button>

          <div className="brands-grid">
            {favoriteBrands.map((brand) => (
              <div 
                key={brand.id} 
                className="brand-card"
                onClick={() => onBrandClick?.(brand)}
              >
                <div className="brand-image-container">
                  {brand.image ? (
                    <img src={brand.image} alt={brand.name} className="brand-image" />
                  ) : (
                    <div className="brand-logo">{brand.logo}</div>
                  )}
                </div>
                <div className="brand-info">
                  <p className="brand-name">{brand.name}</p>
                  <span className="brand-time">
                    <Clock size={12} />
                    {brand.time}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button className="brands-scroll-btn next">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
