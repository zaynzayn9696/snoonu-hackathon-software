import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Bike, 
  Package, 
  MapPin, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  MessageSquare,
  Route,
  BellOff,
  Zap,
  Navigation,
  Coffee,
  Users,
  TrendingUp
} from 'lucide-react';
import './CourierDemoPage.css';

const CourierDemoPage = () => {
  const navigate = useNavigate();
  const [activeOrder, setActiveOrder] = useState(0);
  const [showAIMessage, setShowAIMessage] = useState(false);
  const [silenceMode, setSilenceMode] = useState(false);

  const courier = {
    id: 'CRR-7842',
    name: 'Ahmed Al-Rashid',
    vehicle: 'motorcycle',
    rating: 4.9,
    completedToday: 23,
    currentLoad: 2,
    maxCapacity: 3,
    status: 'on_delivery',
    location: { lat: 25.286, lng: 51.497, area: 'Al Sadd' },
    lastMessageTime: '2 min ago',
    silenceUntil: null
  };

  const activeDeliveries = [
    {
      id: 'ORD-5521',
      customer: 'Sarah M.',
      restaurant: 'Mama Roma Italian',
      pickup: { area: 'Al Sadd', address: 'Building 45, Street 12' },
      dropoff: { area: 'Bin Mahmoud', address: 'Tower 8, Apt 304' },
      status: 'picked_up',
      riskLevel: 'low',
      riskScore: 0.18,
      eta: '8 min',
      priority: 1,
      items: ['Margherita Pizza', 'Tiramisu'],
      aiNote: null
    },
    {
      id: 'ORD-5523',
      customer: 'Khalid R.',
      restaurant: 'Mama Roma Italian',
      pickup: { area: 'Al Sadd', address: 'Building 45, Street 12' },
      dropoff: { area: 'Al Sadd', address: 'Villa 22, Street 8' },
      status: 'picked_up',
      riskLevel: 'medium',
      riskScore: 0.42,
      eta: '14 min',
      priority: 2,
      items: ['Pasta Carbonara', 'Caesar Salad'],
      aiNote: 'Batched with ORD-5521 — same pickup, nearby dropoffs. Saves 12 min total route time.'
    }
  ];

  const pendingBatch = {
    id: 'ORD-5527',
    customer: 'Fatima A.',
    restaurant: 'Thai Express',
    pickup: { area: 'West Bay', address: 'City Center Mall' },
    dropoff: { area: 'The Pearl', address: 'Porto Arabia, Apt 1205' },
    status: 'ready_soon',
    riskLevel: 'high',
    riskScore: 0.71,
    eta: '22 min',
    items: ['Pad Thai', 'Spring Rolls'],
    aiDecision: 'NOT_BATCHED',
    aiReason: 'Different zone (West Bay vs Al Sadd). Adding would increase delay risk for current orders by 67%. Assigned to nearby courier CRR-8103 instead.'
  };

  const aiMessages = [
    {
      id: 1,
      type: 'route_update',
      icon: <Route size={16} />,
      title: 'Route Optimized',
      message: 'Deliver to Bin Mahmoud first (ORD-5521), then Al Sadd (ORD-5523). This saves 4 minutes.',
      time: '2 min ago',
      priority: 'info'
    },
    {
      id: 2,
      type: 'batch_explain',
      icon: <Users size={16} />,
      title: 'Batch Assigned',
      message: 'ORD-5523 added to your route. Same restaurant pickup — no extra wait. Dropoff is 1.2km from your current route.',
      time: '8 min ago',
      priority: 'info'
    },
    {
      id: 3,
      type: 'risk_alert',
      icon: <AlertTriangle size={16} />,
      title: 'Traffic Detected',
      message: 'Congestion on C-Ring Road. Alternative route via Street 45 added. ETA adjusted.',
      time: '12 min ago',
      priority: 'warning'
    }
  ];

  const silenceRules = [
    { rule: 'Max 1 message per 3 minutes during active delivery', active: true },
    { rule: 'No messages while navigating (detected via GPS movement)', active: true },
    { rule: 'Batch only low-urgency updates if courier has 3+ orders', active: false },
    { rule: 'Escalate to voice only for critical route changes', active: true }
  ];

  const stats = {
    avgDeliveryTime: '18 min',
    onTimeRate: '94%',
    batchAcceptRate: '89%',
    earnings: 'QAR 245'
  };

  useEffect(() => {
    const timer = setTimeout(() => setShowAIMessage(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const getRiskColor = (level) => {
    switch(level) {
      case 'low': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'high': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="courier-demo-page">
      <header className="courier-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
        </button>
        <div className="header-title">
          <Bike size={24} />
          <span>Courier Intelligence Demo</span>
        </div>
        <div className="header-badge">AI-Powered</div>
      </header>

      <div className="courier-content">
        {/* Courier Profile Card */}
        <section className="courier-profile-section">
          <div className="courier-profile-card">
            <div className="courier-avatar">
              <Bike size={32} />
            </div>
            <div className="courier-info">
              <h2>{courier.name}</h2>
              <p className="courier-id">{courier.id} • {courier.vehicle}</p>
              <div className="courier-stats-row">
                <span className="stat">⭐ {courier.rating}</span>
                <span className="stat">📦 {courier.completedToday} today</span>
                <span className="stat">📍 {courier.location.area}</span>
              </div>
            </div>
            <div className="courier-status">
              <span className="status-badge active">On Delivery</span>
              <span className="load-indicator">{courier.currentLoad}/{courier.maxCapacity} orders</span>
            </div>
          </div>
        </section>

        {/* Active Deliveries */}
        <section className="deliveries-section">
          <h3><Package size={18} /> Active Deliveries</h3>
          <div className="deliveries-list">
            {activeDeliveries.map((order, idx) => (
              <div 
                key={order.id} 
                className={`delivery-card ${activeOrder === idx ? 'active' : ''}`}
                onClick={() => setActiveOrder(idx)}
              >
                <div className="delivery-header">
                  <div className="order-id-row">
                    <span className="order-id">{order.id}</span>
                    <span className="priority-badge">#{order.priority}</span>
                  </div>
                  <div 
                    className="risk-indicator"
                    style={{ backgroundColor: getRiskColor(order.riskLevel) }}
                  >
                    {order.riskLevel.toUpperCase()} RISK
                  </div>
                </div>
                
                <div className="delivery-route">
                  <div className="route-point pickup">
                    <Coffee size={14} />
                    <div>
                      <strong>{order.restaurant}</strong>
                      <span>{order.pickup.area}</span>
                    </div>
                    <CheckCircle size={14} className="status-icon done" />
                  </div>
                  <div className="route-line"></div>
                  <div className="route-point dropoff">
                    <MapPin size={14} />
                    <div>
                      <strong>{order.customer}</strong>
                      <span>{order.dropoff.area} • {order.dropoff.address}</span>
                    </div>
                    <Clock size={14} className="status-icon pending" />
                  </div>
                </div>

                <div className="delivery-footer">
                  <div className="eta">
                    <Navigation size={14} />
                    <span>ETA: {order.eta}</span>
                  </div>
                  <div className="items-count">{order.items.length} items</div>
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

        {/* AI Decision: Why NOT Batched */}
        <section className="ai-decision-section">
          <h3><Zap size={18} /> AI Batching Decision</h3>
          <div className="decision-card not-batched">
            <div className="decision-header">
              <span className="decision-badge rejected">NOT ASSIGNED TO YOU</span>
              <span className="order-ref">{pendingBatch.id}</span>
            </div>
            <div className="decision-details">
              <p><strong>{pendingBatch.restaurant}</strong> → {pendingBatch.dropoff.area}</p>
              <div className="decision-reason">
                <AlertTriangle size={16} />
                <p>{pendingBatch.aiReason}</p>
              </div>
            </div>
            <div className="decision-metrics">
              <div className="metric">
                <span className="label">Risk if Added</span>
                <span className="value high">+67%</span>
              </div>
              <div className="metric">
                <span className="label">Zone Match</span>
                <span className="value">No</span>
              </div>
              <div className="metric">
                <span className="label">Reassigned To</span>
                <span className="value">CRR-8103</span>
              </div>
            </div>
          </div>
        </section>

        {/* AI Messages Stream */}
        <section className="ai-messages-section">
          <div className="section-header">
            <h3><MessageSquare size={18} /> AI Messages</h3>
            <button 
              className={`silence-toggle ${silenceMode ? 'active' : ''}`}
              onClick={() => setSilenceMode(!silenceMode)}
            >
              <BellOff size={14} />
              {silenceMode ? 'Silence On' : 'Silence Off'}
            </button>
          </div>
          
          <div className={`messages-list ${silenceMode ? 'silenced' : ''}`}>
            {aiMessages.map((msg, idx) => (
              <div 
                key={msg.id} 
                className={`ai-message ${msg.priority} ${showAIMessage && idx === 0 ? 'highlight' : ''}`}
              >
                <div className="message-icon">{msg.icon}</div>
                <div className="message-content">
                  <div className="message-header">
                    <strong>{msg.title}</strong>
                    <span className="message-time">{msg.time}</span>
                  </div>
                  <p>{msg.message}</p>
                </div>
              </div>
            ))}
          </div>

          {silenceMode && (
            <div className="silence-notice">
              <BellOff size={16} />
              <span>Non-critical messages paused during active navigation</span>
            </div>
          )}
        </section>

        {/* Silence Rules */}
        <section className="silence-rules-section">
          <h3><BellOff size={18} /> Courier Silence Rules</h3>
          <p className="section-subtitle">AI respects courier focus — no notification fatigue</p>
          <div className="rules-list">
            {silenceRules.map((rule, idx) => (
              <div key={idx} className={`rule-item ${rule.active ? 'active' : ''}`}>
                <div className={`rule-status ${rule.active ? 'on' : 'off'}`}>
                  {rule.active ? 'ON' : 'OFF'}
                </div>
                <span>{rule.rule}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Today's Performance */}
        <section className="performance-section">
          <h3><TrendingUp size={18} /> Today's Performance</h3>
          <div className="performance-grid">
            <div className="perf-card">
              <span className="perf-value">{stats.avgDeliveryTime}</span>
              <span className="perf-label">Avg Delivery</span>
            </div>
            <div className="perf-card">
              <span className="perf-value">{stats.onTimeRate}</span>
              <span className="perf-label">On-Time</span>
            </div>
            <div className="perf-card">
              <span className="perf-value">{stats.batchAcceptRate}</span>
              <span className="perf-label">Batch Accept</span>
            </div>
            <div className="perf-card highlight">
              <span className="perf-value">{stats.earnings}</span>
              <span className="perf-label">Earnings</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CourierDemoPage;
