import { X, Minus, Plus, Trash2, ShoppingBag, Clock, ArrowRight } from 'lucide-react';
import './CartPanel.css';

export default function CartPanel({ isOpen, onClose, cartItems = [], onUpdateQuantity, onRemoveItem, onCheckout }) {
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal > 100 ? 0 : (subtotal > 0 ? 10 : 0);
  const total = subtotal + deliveryFee;

  return (
    <>
      <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      
      <div className={`cart-panel ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <div className="cart-header-left">
            <div className="cart-header-icon">
              <ShoppingBag size={22} />
            </div>
            <div className="cart-header-text">
              <h3>Your Cart</h3>
              <p>{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}</p>
            </div>
          </div>
          <button className="cart-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {cartItems.length > 0 ? (
          <>
            <div className="cart-restaurant">
              <div className="cart-restaurant-logo">🛒</div>
              <div className="cart-restaurant-info">
                <h4>Snoonu Market</h4>
                <p><Clock size={14} /> 25-35 min delivery</p>
              </div>
            </div>

            <div className="cart-items">
              {cartItems.map((item) => (
                <div key={item.id} className="cart-item">
                  <img src={item.image} alt={item.name} className="cart-item-image" />
                  <div className="cart-item-details">
                    <h4 className="cart-item-name">{item.name}</h4>
                    <p className="cart-item-variant">{item.store}</p>
                    <div className="cart-item-bottom">
                      <span className="cart-item-price">{item.price} QR</span>
                      <div className="cart-item-quantity">
                        <button className="cart-qty-btn" onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}><Minus size={14} /></button>
                        <span className="cart-qty-value">{item.quantity}</span>
                        <button className="cart-qty-btn" onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}><Plus size={14} /></button>
                      </div>
                    </div>
                  </div>
                  <button className="cart-item-delete" onClick={() => onRemoveItem(item.id)}><Trash2 size={18} /></button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>{subtotal} QR</span>
              </div>
              <div className="cart-summary-row">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? 'FREE' : `${deliveryFee} QR`}</span>
              </div>
              {deliveryFee === 0 && subtotal > 0 && (
                <div className="cart-free-delivery">🎉 Free delivery on orders over 100 QR!</div>
              )}
              <div className="cart-summary-row total">
                <span>Total</span>
                <span>{total} QR</span>
              </div>
              <div className="cart-promo">
                <input type="text" placeholder="Promo code" />
                <button>Apply</button>
              </div>
              <button className="cart-checkout-btn" onClick={onCheckout}>
                Proceed to Checkout
                <ArrowRight size={20} />
              </button>
            </div>
          </>
        ) : (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingBag size={48} />
            </div>
            <h4>Your cart is empty</h4>
            <p>Add items to get started</p>
            <button className="cart-empty-btn" onClick={onClose}>Start Shopping</button>
          </div>
        )}
      </div>
    </>
  );
}
