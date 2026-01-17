import { useState } from 'react';
import { X, CreditCard, MapPin, Clock, Check, ShoppingBag, Sparkles } from 'lucide-react';
import './CheckoutModal.css';

const API_URL = 'http://localhost:3001/api';

export default function CheckoutModal({ cartItems, onClose, onSuccess, isAuthenticated, user, onLoginRequired }) {
  const [step, setStep] = useState(1); // 1: Review, 2: Payment, 3: Success
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal > 100 ? 0 : 10;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      onLoginRequired();
      return;
    }

    setIsProcessing(true);
    setStep(2);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      // Save order to backend
      const token = localStorage.getItem('snoonu_token');
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: user.id,
          items: cartItems.map(item => item.name),
          total,
          restaurant: cartItems[0]?.store || 'Snoonu Market',
          orderType: 'delivery'
        })
      });

      if (res.ok) {
        const data = await res.json();
        setOrderId(data.orderId);
      }
    } catch (err) {
      console.error('Order failed:', err);
    }

    setStep(3);
    setIsProcessing(false);
  };

  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal" onClick={e => e.stopPropagation()}>
        <button className="checkout-close" onClick={onClose}>
          <X size={20} />
        </button>

        {step === 1 && (
          <div className="checkout-review">
            <div className="checkout-header">
              <ShoppingBag size={24} />
              <h2>Review Order</h2>
            </div>

            <div className="checkout-items">
              {cartItems.map(item => (
                <div key={item.id} className="checkout-item">
                  <img src={item.image} alt={item.name} />
                  <div className="checkout-item-details">
                    <h4>{item.name}</h4>
                    <p>{item.store}</p>
                  </div>
                  <div className="checkout-item-qty">x{item.quantity}</div>
                  <div className="checkout-item-price">{item.price * item.quantity} QR</div>
                </div>
              ))}
            </div>

            <div className="checkout-delivery">
              <div className="checkout-delivery-icon">
                <MapPin size={20} />
              </div>
              <div className="checkout-delivery-info">
                <h4>Delivery Address</h4>
                <p>{user?.location || 'West Bay, Doha, Qatar'}</p>
              </div>
              <button className="checkout-delivery-change">Change</button>
            </div>

            <div className="checkout-time">
              <div className="checkout-time-icon">
                <Clock size={20} />
              </div>
              <div className="checkout-time-info">
                <h4>Estimated Delivery</h4>
                <p>25-35 minutes</p>
              </div>
            </div>

            <div className="checkout-summary">
              <div className="checkout-summary-row">
                <span>Subtotal</span>
                <span>{subtotal} QR</span>
              </div>
              <div className="checkout-summary-row">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? 'FREE' : `${deliveryFee} QR`}</span>
              </div>
              <div className="checkout-summary-row total">
                <span>Total</span>
                <span>{total} QR</span>
              </div>
            </div>

            <button className="checkout-btn" onClick={handleCheckout}>
              <CreditCard size={20} />
              <span>{isAuthenticated ? 'Place Order' : 'Login to Checkout'}</span>
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="checkout-processing">
            <div className="checkout-processing-animation">
              <div className="checkout-spinner">
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
                <CreditCard size={32} className="spinner-icon" />
              </div>
            </div>
            <h2>Processing Payment</h2>
            <p>Please wait while we confirm your order...</p>
          </div>
        )}

        {step === 3 && (
          <div className="checkout-success">
            <div className="checkout-success-icon">
              <Check size={40} />
            </div>
            <h2>Order Confirmed!</h2>
            <p className="checkout-order-id">Order #{orderId || '12345'}</p>
            
            <div className="checkout-success-details">
              <div className="success-detail">
                <Clock size={18} />
                <span>Arriving in 25-35 mins</span>
              </div>
              <div className="success-detail">
                <MapPin size={18} />
                <span>{user?.location || 'West Bay, Doha'}</span>
              </div>
            </div>

            <div className="checkout-ai-note">
              <Sparkles size={18} />
              <p>Your AI assistant will remember this order and can suggest it again!</p>
            </div>

            <button className="checkout-done-btn" onClick={onSuccess}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
