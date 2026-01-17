import { Star, Clock, Heart, Bike } from 'lucide-react';
import './RestaurantCard.css';

export default function RestaurantCard({ restaurant, onClick }) {
  const getPromoClass = () => {
    if (restaurant.promoColor === '#E31837') return 'red';
    if (restaurant.promoColor === '#4CAF50') return 'green';
    return 'orange';
  };

  return (
    <div className="restaurant-card" onClick={() => onClick?.(restaurant)}>
      <div className="restaurant-image-container">
        <img src={restaurant.image} alt={restaurant.name} className="restaurant-image" />
        <div className="restaurant-overlay"></div>
        
        {restaurant.promo && (
          <div className={`restaurant-promo ${getPromoClass()}`}>
            {restaurant.promo}
          </div>
        )}

        <button className="restaurant-favorite">
          <Heart size={18} />
        </button>

        <div className="restaurant-image-info">
          <h3 className="restaurant-name">{restaurant.name}</h3>
          <div className="restaurant-delivery-time">
            <Clock size={14} />
            <span>{restaurant.deliveryTime} min</span>
          </div>
        </div>
      </div>

      <div className="restaurant-content">
        <div className="restaurant-rating-row">
          <div className="restaurant-rating-badge">
            <Star size={14} />
            <span className="restaurant-rating-value">{restaurant.rating}</span>
          </div>
          <span className="restaurant-reviews">{restaurant.reviews.toLocaleString()} reviews</span>
        </div>

        <div className="restaurant-categories">
          {restaurant.categories.slice(0, 3).map((cat, index) => (
            <span key={index} className="restaurant-category-tag">{cat}</span>
          ))}
        </div>

        <div className="restaurant-footer">
          <div className="restaurant-delivery-fee">
            <Bike size={16} />
            <span>{restaurant.deliveryFee} QR delivery</span>
          </div>
          <button className="restaurant-view-menu">View Menu</button>
        </div>
      </div>
    </div>
  );
}
