import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  ChefHat, 
  Package, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  Bike,
  Timer,
  Utensils,
  TrendingUp,
  Users,
  Zap,
  Bell,
  ThermometerSun
} from 'lucide-react';
import './RestaurantDemoPage.css';

const RestaurantDemoPage = () => {
  const navigate = useNavigate();
  const [selectedOrder, setSelectedOrder] = useState(0);

  const restaurant = {
    id: 'RST-1842',
    name: 'Mama Roma Italian Kitchen',
    type: 'Italian Restaurant',
    avgPrepTime: '18 min',
    currentLoad: 'High',
    ordersInProgress: 7,
    couriersNearby: 4,
    rating: 4.7,
    location: { area: 'Al Sadd', address: 'Building 45, Street 12' }
  };

  const activeOrders = [
    {
      id: 'ORD-5521',
      customer: 'Sarah M.',
      items: [
        { name: 'Margherita Pizza', qty: 1, prepTime: 15, status: 'cooking' },
        { name: 'Tiramisu', qty: 1, prepTime: 5, status: 'ready' }
      ],
      totalPrepTime: 15,
      timeElapsed: 12,
      status: 'preparing',
      priority: 'normal',
      courier: {
        id: 'CRR-7842',
        name: 'Ahmed',
        eta: '3 min',
        status: 'en_route'
      },
      aiNote: null
    },
    {
      id: 'ORD-5523',
      customer: 'Khalid R.',
      items: [
        { name: 'Pasta Carbonara', qty: 1, prepTime: 12, status: 'ready' },
        { name: 'Caesar Salad', qty: 1, prepTime: 5, status: 'ready' }
      ],
      totalPrepTime: 12,
      timeElapsed: 14,
      status: 'ready',
      priority: 'normal',
      courier: {
        id: 'CRR-7842',
        name: 'Ahmed',
        eta: '3 min',
        status: 'en_route'
      },
      aiNote: 'Batched with ORD-5521 — same courier will pick up both.'
    },
    {
      id: 'ORD-5529',
      customer: 'Mohammed K.',
      items: [
        { name: 'Quattro Formaggi Pizza', qty: 2, prepTime: 18, status: 'queued' },
        { name: 'Garlic Bread', qty: 1, prepTime: 8, status: 'queued' }
      ],
      totalPrepTime: 18,
      timeElapsed: 2,
      status: 'queued',
      priority: 'high',
      courier: {
        id: 'CRR-8103',
        name: 'Youssef',
        eta: '8 min',
        status: 'assigned'
      },
      aiNote: 'Premium customer — prioritize to maintain satisfaction score.'
    }
  ];

  const aiInsights = [
    {
      type: 'courier_sync',
      icon: <Bike size={16} />,
      title: 'Courier Timing Optimized',
      message: 'Ahmed (CRR-7842) will arrive in 3 min. ORD-5521 pizza ready in 3 min. Perfect sync — no wait time for either party.',
      priority: 'success'
    },
    {
      type: 'batch_info',
      icon: <Users size={16} />,
      title: 'Multi-Pickup Active',
      message: 'Ahmed will collect 2 orders (ORD-5521, ORD-5523). Both ready by arrival. Total pickup time: ~2 min.',
      priority: 'info'
    },
    {
      type: 'prep_alert',
      icon: <Timer size={16} />,
      title: 'Prep Delay Risk',
      message: 'ORD-5529 has 2x pizza. If kitchen load stays high, consider starting now to meet Youssef\'s 8 min arrival.',
      priority: 'warning'
    }
  ];

  const prepMetrics = {
    avgPrepAccuracy: '94%',
    onTimePickups: '91%',
    courierWaitAvg: '1.2 min',
    foodWaitAvg: '0.8 min'
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'ready': return '#10b981';
      case 'cooking':
      case 'preparing': return '#f59e0b';
      case 'queued': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getProgressPercent = (elapsed, total) => {
    return Math.min((elapsed / total) * 100, 100);
  };

  return (
    <div className="restaurant-demo-page">
      <header className="restaurant-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
        </button>
        <div className="header-title">
          <ChefHat size={24} />
          <span>Restaurant Intelligence Demo</span>
        </div>
        <div className="header-badge">AI-Powered</div>
      </header>

      <div className="restaurant-content">
        {/* Restaurant Profile */}
        <section className="restaurant-profile-section">
          <div className="restaurant-profile-card">
            <div className="restaurant-avatar">
              <Utensils size={32} />
            </div>
            <div className="restaurant-info">
              <h2>{restaurant.name}</h2>
              <p className="restaurant-type">{restaurant.type} • {restaurant.location.area}</p>
              <div className="restaurant-stats-row">
                <span className="stat">⭐ {restaurant.rating}</span>
                <span className="stat">⏱️ {restaurant.avgPrepTime} avg prep</span>
                <span className="stat">🚴 {restaurant.couriersNearby} couriers nearby</span>
              </div>
            </div>
            <div className="restaurant-status">
              <span className={`load-badge ${restaurant.currentLoad.toLowerCase()}`}>
                {restaurant.currentLoad} Load
              </span>
              <span className="orders-count">{restaurant.ordersInProgress} orders active</span>
            </div>
          </div>
        </section>

        {/* AI Insights Panel */}
        <section className="ai-insights-section">
          <h3><Zap size={18} /> AI Coordination Insights</h3>
          <div className="insights-list">
            {aiInsights.map((insight, idx) => (
              <div key={idx} className={`insight-card ${insight.priority}`}>
                <div className="insight-icon">{insight.icon}</div>
                <div className="insight-content">
                  <strong>{insight.title}</strong>
                  <p>{insight.message}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Active Orders */}
        <section className="orders-section">
          <h3><Package size={18} /> Active Orders</h3>
          <div className="orders-list">
            {activeOrders.map((order, idx) => (
              <div 
                key={order.id} 
                className={`order-card ${selectedOrder === idx ? 'selected' : ''}`}
                onClick={() => setSelectedOrder(idx)}
              >
                <div className="order-header">
                  <div className="order-id-row">
                    <span className="order-id">{order.id}</span>
                    {order.priority === 'high' && (
                      <span className="priority-tag">⭐ PRIORITY</span>
                    )}
                  </div>
                  <div 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {order.status.toUpperCase()}
                  </div>
                </div>

                <div className="order-items">
                  {order.items.map((item, i) => (
                    <div key={i} className="item-row">
                      <span className="item-name">{item.qty}x {item.name}</span>
                      <span 
                        className="item-status"
                        style={{ color: getStatusColor(item.status) }}
                      >
                        {item.status === 'ready' && <CheckCircle size={14} />}
                        {item.status === 'cooking' && <ThermometerSun size={14} />}
                        {item.status === 'queued' && <Clock size={14} />}
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="prep-progress">
                  <div className="progress-header">
                    <span>Prep Progress</span>
                    <span>{order.timeElapsed}/{order.totalPrepTime} min</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ 
                        width: `${getProgressPercent(order.timeElapsed, order.totalPrepTime)}%`,
                        backgroundColor: order.status === 'ready' ? '#10b981' : '#f59e0b'
                      }}
                    ></div>
                  </div>
                </div>

                <div className="courier-info-row">
                  <Bike size={16} />
                  <div className="courier-details">
                    <span className="courier-name">{order.courier.name} ({order.courier.id})</span>
                    <span className="courier-status">
                      {order.courier.status === 'en_route' ? '🟢 En route' : '🔵 Assigned'} • ETA {order.courier.eta}
                    </span>
                  </div>
                </div>

                {order.aiNote && (
                  <div className="ai-note">
                    <Zap size={14} />
                    <span>{order.aiNote}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Courier-Kitchen Sync Visualization */}
        <section className="sync-section">
          <h3><Clock size={18} /> Courier-Kitchen Sync</h3>
          <p className="section-subtitle">AI coordinates prep timing with courier arrival</p>
          <div className="sync-visualization">
            <div className="sync-timeline">
              <div className="timeline-marker kitchen">
                <ChefHat size={16} />
                <span>Kitchen</span>
              </div>
              <div className="timeline-bar">
                <div className="timeline-progress" style={{ width: '80%' }}></div>
                <div className="sync-point" style={{ left: '80%' }}>
                  <div className="sync-dot"></div>
                  <span className="sync-label">3 min</span>
                </div>
              </div>
              <div className="timeline-marker courier">
                <Bike size={16} />
                <span>Courier</span>
              </div>
            </div>
            <div className="sync-status">
              <CheckCircle size={18} className="sync-ok" />
              <span>Perfect Sync — No wait time expected</span>
            </div>
          </div>
        </section>

        {/* Performance Metrics */}
        <section className="metrics-section">
          <h3><TrendingUp size={18} /> Today's Sync Metrics</h3>
          <div className="metrics-grid">
            <div className="metric-card">
              <span className="metric-value">{prepMetrics.avgPrepAccuracy}</span>
              <span className="metric-label">Prep Accuracy</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">{prepMetrics.onTimePickups}</span>
              <span className="metric-label">On-Time Pickups</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">{prepMetrics.courierWaitAvg}</span>
              <span className="metric-label">Courier Wait</span>
            </div>
            <div className="metric-card highlight">
              <span className="metric-value">{prepMetrics.foodWaitAvg}</span>
              <span className="metric-label">Food Wait</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default RestaurantDemoPage;
