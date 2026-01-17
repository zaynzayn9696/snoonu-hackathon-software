import { useState, useMemo } from 'react';
import { UtensilsCrossed, ChevronRight, Truck, Clock, Gift, Star, ChevronLeft } from 'lucide-react';
import RestaurantCard from './RestaurantCard';
import { restaurants, restaurantFilters } from '../data/staticData';
import './RestaurantsSection.css';

export default function RestaurantsSection({ onRestaurantClick }) {
  const [activeFilters, setActiveFilters] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);

  const filterButtons = [
    { id: 'delivery', label: 'Free Delivery', icon: Truck },
    { id: 'busy', label: 'Busy', icon: Clock },
    { id: 'gift', label: 'Snoonu Gift', icon: Gift },
    { id: 'rating', label: '5 stars', icon: Star },
  ];

  // Filter restaurants based on active category
  const filteredRestaurants = useMemo(() => {
    let result = [...restaurants];
    
    // Filter by category
    if (activeCategory) {
      const categoryFilter = restaurantFilters.find(f => f.id === activeCategory);
      if (categoryFilter) {
        const categoryName = categoryFilter.name.toLowerCase();
        result = result.filter(r => 
          r.categories?.some(c => c.toLowerCase().includes(categoryName)) ||
          (categoryName === 'promo' && r.promo) ||
          (categoryName === 'coffee' && r.categories?.some(c => c.toLowerCase().includes('cafe'))) ||
          (categoryName === 'breakfast' && r.categories?.some(c => c.toLowerCase().includes('breakfast'))) ||
          (categoryName === 'arabic' && r.categories?.some(c => c.toLowerCase().includes('arabic'))) ||
          (categoryName === 'sweets' && r.categories?.some(c => c.toLowerCase().includes('dessert')))
        );
      }
    }
    
    // Filter by additional filters
    if (activeFilters.includes('delivery')) {
      result = result.filter(r => r.deliveryFee === 0 || r.promo?.toLowerCase().includes('free delivery'));
    }
    if (activeFilters.includes('rating')) {
      result = result.filter(r => r.rating >= 4.5);
    }
    
    return result;
  }, [activeCategory, activeFilters]);

  return (
    <section id="restaurants" className="restaurants-section">
      <div className="restaurants-container">
        <div className="restaurants-header">
          <div className="restaurants-icon">
            <UtensilsCrossed size={28} />
          </div>
          <div className="restaurants-title-text">
            <h1>Restaurants & Cafes</h1>
            <p>Satisfy your cravings with our delivery partners</p>
          </div>
        </div>

        <div className="restaurants-categories">
          <button className="categories-scroll-btn prev"><ChevronLeft size={20} /></button>
          
          <div className="restaurants-categories-scroll">
            {restaurantFilters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveCategory(activeCategory === filter.id ? null : filter.id)}
                className={`restaurant-category ${activeCategory === filter.id ? 'active' : ''}`}
              >
                <div className="restaurant-category-icon">{filter.icon}</div>
                <span className="restaurant-category-name">{filter.name}</span>
              </button>
            ))}
          </div>

          <button className="categories-scroll-btn next"><ChevronRight size={20} /></button>
        </div>

        <div className="restaurants-filters">
          {filterButtons.map((filter) => {
            const Icon = filter.icon;
            return (
              <button
                key={filter.id}
                onClick={() => setActiveFilters(prev => 
                  prev.includes(filter.id) ? prev.filter(f => f !== filter.id) : [...prev, filter.id]
                )}
                className={`restaurant-filter-btn ${activeFilters.includes(filter.id) ? 'active' : ''}`}
              >
                <Icon size={16} />
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className="restaurants-grid">
          {filteredRestaurants.length > 0 ? (
            filteredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} onClick={onRestaurantClick} />
            ))
          ) : (
            <div className="restaurants-empty">
              <p>No restaurants found for this filter. Try another category!</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
