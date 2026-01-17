import { useState, useEffect } from 'react';
import { Truck, Leaf, X, Check, MapPin, Clock, Zap } from 'lucide-react';
import './SmartBatching.css';

export default function SmartBatching({ isVisible, onAccept, onDismiss, batchData }) {
  const [isShowing, setIsShowing] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);
  
  // Dynamic or default values
  const savings = batchData?.savings || Math.floor(Math.random() * 3) + 2; // 2-4 QR
  const co2Saved = batchData?.co2Saved || (Math.random() * 0.3 + 0.1).toFixed(2); // 0.1-0.4 kg
  const extraTime = batchData?.extraTime || Math.floor(Math.random() * 6) + 5; // 5-10 min
  const otherStops = batchData?.otherStops || 1;
  const courierName = batchData?.courierName || 'Ahmed';
  const vehicleType = batchData?.vehicleType || 'motorbike';

  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => setIsShowing(true), 500);
      return () => clearTimeout(timer);
    } else {
      setIsShowing(false);
      setAnimationStep(0);
    }
  }, [isVisible]);

  // Animate the route visualization
  useEffect(() => {
    if (!isShowing) return;
    const interval = setInterval(() => {
      setAnimationStep(prev => (prev + 1) % 4);
    }, 1200);
    return () => clearInterval(interval);
  }, [isShowing]);

  if (!isShowing) return null;

  const vehicleEmoji = vehicleType === 'car' ? '🚗' : vehicleType === 'bike' ? '🚲' : '🏍️';

  return (
    <div className="smart-batching-overlay">
      <div className="smart-batching-card">
        <button className="smart-batching-close" onClick={onDismiss}>
          <X size={18} />
        </button>
        
        <div className="smart-batching-badge">
          <Zap size={12} />
          AI Optimized
        </div>
        
        <div className="smart-batching-icon">
          <Truck size={28} />
          <div className="smart-batching-pulse"></div>
        </div>

        <h3 className="smart-batching-title">Smart Delivery Available!</h3>
        
        <p className="smart-batching-desc">
          <strong>{courierName}</strong> is nearby with {otherStops} other {otherStops === 1 ? 'order' : 'orders'} heading your way.
        </p>

        <div className="smart-batching-savings">
          <div className="smart-batching-saving">
            <span className="saving-value">{savings} QR</span>
            <span className="saving-label">Saved</span>
          </div>
          <div className="smart-batching-divider"></div>
          <div className="smart-batching-saving eco">
            <Leaf size={16} />
            <span className="saving-value">{co2Saved} kg</span>
            <span className="saving-label">CO₂ reduced</span>
          </div>
        </div>

        <div className="smart-batching-visual">
          <div className="batching-route">
            <div className={`route-point restaurant ${animationStep >= 0 ? 'active' : ''}`}>
              <span>🍔</span>
              <div className="route-label">Your order</div>
            </div>
            <div className={`route-line ${animationStep >= 1 ? 'active' : ''}`}>
              <div className={`route-truck ${animationStep === 1 ? 'moving' : ''}`}>{vehicleEmoji}</div>
            </div>
            <div className={`route-point other ${animationStep >= 2 ? 'active' : ''}`}>
              <span>📦</span>
              <div className="route-label">Nearby drop</div>
            </div>
            <div className={`route-line ${animationStep >= 3 ? 'active' : ''}`}></div>
            <div className={`route-point home ${animationStep >= 3 ? 'active' : ''}`}>
              <span>🏠</span>
              <div className="route-label">Your home</div>
            </div>
          </div>
        </div>

        <div className="smart-batching-eta">
          <Clock size={16} />
          <span>+{extraTime} min to delivery</span>
          <MapPin size={16} />
          <span>{otherStops + 1} total stops</span>
        </div>

        <div className="smart-batching-actions">
          <button className="smart-batching-btn accept" onClick={onAccept}>
            <Check size={18} />
            Yes, batch it!
          </button>
          <button className="smart-batching-btn decline" onClick={onDismiss}>
            No thanks
          </button>
        </div>

        <p className="smart-batching-note">
          Same fresh quality guaranteed • Helps reduce emissions 🌱
        </p>
      </div>
    </div>
  );
}
