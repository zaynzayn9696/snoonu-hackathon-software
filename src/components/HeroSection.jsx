import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Zap, Percent, Star, Truck } from 'lucide-react';
import './HeroSection.css';

export default function HeroSection({ onCategoryClick, onPromoClick, onFilterChange }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeFilter, setActiveFilter] = useState('for-you');

  const banners = [
    { 
      id: 1, 
      title: 'Worthy Deals', 
      subtitle: 'Up to 60% Off on top brands', 
      image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&q=80',
      gradient: 'hero-gradient-1' 
    },
    { 
      id: 2, 
      title: 'Fresh Groceries', 
      subtitle: 'Farm fresh produce delivered', 
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80',
      gradient: 'hero-gradient-2' 
    },
    { 
      id: 3, 
      title: 'Food Festival', 
      subtitle: 'Discover restaurants near you', 
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80',
      gradient: 'hero-gradient-3' 
    },
  ];

  const handleFilterClick = (filterId) => {
    setActiveFilter(filterId);
    onFilterChange?.(filterId);
    // Scroll to market section
    const element = document.getElementById('section-market');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide((prev) => (prev + 1) % banners.length), 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  return (
    <section className="hero-section">
      <div className="hero-container">
        {/* Premium Banner Grid */}
        <div className="hero-banner-grid">
          {/* Main Banner with Image */}
          <div className="hero-main-banner">
            <div className="hero-banner-image" style={{ backgroundImage: `url(${banners[currentSlide].image})` }}>
              <div className="hero-banner-overlay"></div>
            </div>
            
            <div className="hero-banner-content">
              <div className="hero-banner-badge">
                <Zap size={14} />
                <span>Featured</span>
              </div>
              <h2 className="hero-banner-title">{banners[currentSlide].title}</h2>
              <p className="hero-banner-subtitle">{banners[currentSlide].subtitle}</p>
              <button className="hero-banner-cta" onClick={() => onPromoClick?.(banners[currentSlide])}>
                <span>Shop Now</span>
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Navigation */}
            <div className="hero-slide-nav">
              {banners.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`hero-slide-dot ${idx === currentSlide ? 'active' : ''}`}
                />
              ))}
            </div>

            <button className="hero-nav-btn hero-nav-prev" onClick={() => setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length)}>
              <ChevronLeft size={20} />
            </button>
            <button className="hero-nav-btn hero-nav-next" onClick={() => setCurrentSlide((prev) => (prev + 1) % banners.length)}>
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Side Banners with Images */}
          <div className="hero-side-banners">
            <div 
              className="hero-side-banner" 
              onClick={() => onCategoryClick?.({ id: 'electronics', name: 'Electronics' })}
              style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&q=80)' }}
            >
              <div className="hero-side-overlay"></div>
              <div className="hero-side-content">
                <span className="hero-side-tag">New</span>
                <h3 className="hero-side-title">Electronics</h3>
                <p className="hero-side-link">Shop now →</p>
              </div>
            </div>
            <div 
              className="hero-side-banner" 
              onClick={() => onPromoClick?.({ id: 'special', title: 'Special Offers' })}
              style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1607082350899-7e105aa886ae?w=400&q=80)' }}
            >
              <div className="hero-side-overlay"></div>
              <div className="hero-side-content">
                <span className="hero-side-tag sale">-50%</span>
                <h3 className="hero-side-title">Flash Sale</h3>
                <p className="hero-side-link">Limited time →</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs - Now Functional */}
        <div className="hero-filters">
          <button 
            className={`hero-filter-btn ${activeFilter === 'for-you' ? 'active' : ''}`}
            onClick={() => handleFilterClick('for-you')}
          >
            <Sparkles size={16} />
            For You
          </button>
          <button 
            className={`hero-filter-btn ${activeFilter === 'promo' ? 'active' : ''}`}
            onClick={() => handleFilterClick('promo')}
          >
            <Percent size={16} />
            Promo
          </button>
          <button 
            className={`hero-filter-btn ${activeFilter === 'top-rated' ? 'active' : ''}`}
            onClick={() => handleFilterClick('top-rated')}
          >
            <Star size={16} />
            Top Rated
          </button>
          <button 
            className={`hero-filter-btn ${activeFilter === 'free-delivery' ? 'active' : ''}`}
            onClick={() => handleFilterClick('free-delivery')}
          >
            <Truck size={16} />
            Free Delivery
          </button>
        </div>
      </div>
    </section>
  );
}
