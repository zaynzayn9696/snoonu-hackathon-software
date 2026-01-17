import { Package, Clock, CheckCircle, ChevronRight } from 'lucide-react';
import './UserPages.css';

const mockOrders = [
  { id: 'ORD-2024-001', date: '2024-01-12', status: 'Delivered', total: 89, items: ['Big Mac Meal', 'McFlurry'] },
  { id: 'ORD-2024-002', date: '2024-01-10', status: 'Delivered', total: 156, items: ['Family Biryani', 'Naan x4', 'Raita'] },
  { id: 'ORD-2024-003', date: '2024-01-08', status: 'Delivered', total: 42, items: ['Cappuccino', 'Croissant'] },
];

export default function OrderHistoryPage({ onClose }) {
  return (
    <div className="user-page-overlay" onClick={onClose}>
      <div className="user-page-modal large" onClick={e => e.stopPropagation()}>
        <div className="user-page-header">
          <h2>Order History</h2>
          <button className="user-page-close" onClick={onClose}>&times;</button>
        </div>
        
        <div className="user-page-content">
          {mockOrders.length === 0 ? (
            <div className="empty-state">
              <Package size={48} />
              <h3>No orders yet</h3>
              <p>Your order history will appear here</p>
            </div>
          ) : (
            <div className="orders-list">
              {mockOrders.map(order => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <div className="order-id">{order.id}</div>
                    <div className="order-status delivered">
                      <CheckCircle size={14} />
                      {order.status}
                    </div>
                  </div>
                  <div className="order-items">
                    {order.items.join(' • ')}
                  </div>
                  <div className="order-footer">
                    <div className="order-date">
                      <Clock size={14} />
                      {order.date}
                    </div>
                    <div className="order-total">{order.total} QR</div>
                  </div>
                  <button className="order-reorder">
                    Reorder <ChevronRight size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
