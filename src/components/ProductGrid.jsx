import { useMemo } from 'react';
import { ChevronRight, TrendingUp, Sparkles, Percent, Star, Truck } from 'lucide-react';
import ProductCard from './ProductCard';
import { products } from '../data/staticData';
import './ProductGrid.css';

const filterConfig = {
  'for-you': { title: 'For You', subtitle: 'Personalized picks based on your taste', icon: Sparkles },
  'promo': { title: 'On Sale', subtitle: 'Best deals and discounts', icon: Percent },
  'top-rated': { title: 'Top Rated', subtitle: 'Highest rated by customers', icon: Star },
  'free-delivery': { title: 'Free Delivery', subtitle: 'No delivery fees on these items', icon: Truck },
};

export default function ProductGrid({ title = 'Trending Products', onAddToCart, onProductClick, activeFilter = 'for-you' }) {
  
  const filteredProducts = useMemo(() => {
    switch (activeFilter) {
      case 'promo':
        return products.filter(p => p.discount > 0).sort((a, b) => b.discount - a.discount);
      case 'top-rated':
        return [...products].sort((a, b) => b.rating - a.rating);
      case 'free-delivery':
        return products.filter(p => p.freeDelivery || p.price > 50);
      case 'for-you':
      default:
        return products;
    }
  }, [activeFilter]);

  const config = filterConfig[activeFilter] || filterConfig['for-you'];
  const Icon = config.icon;

  return (
    <section className="product-grid-section">
      <div className="product-grid-container">
        <div className="product-grid-header">
          <div className="product-grid-title-group">
            <div className="product-grid-icon">
              <Icon size={22} />
            </div>
            <div>
              <h2 className="product-grid-title">{config.title}</h2>
              <p className="product-grid-subtitle">{config.subtitle}</p>
            </div>
          </div>
          <button className="product-grid-view-all">
            View All
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard 
              key={product.id}
              product={product} 
              onAddToCart={onAddToCart}
              onProductClick={onProductClick}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
