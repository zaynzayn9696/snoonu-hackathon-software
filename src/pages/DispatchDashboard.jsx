import { useState, useEffect, useCallback } from 'react';
import { 
  Truck, Package, MapPin, Clock, TrendingUp, TrendingDown, 
  Play, Pause, RotateCcw, ChevronRight, Zap, Leaf, DollarSign,
  Users, Route, Target, AlertCircle, CheckCircle, ArrowLeft
} from 'lucide-react';
import './DispatchDashboard.css';

const API_URL = 'http://localhost:3001/api';

export default function DispatchDashboard({ onClose }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [dispatchResult, setDispatchResult] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/dispatch/data`);
      const result = await response.json();
      if (result.success) {
        setData(result);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to connect to backend. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const runOptimization = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/dispatch/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const result = await response.json();
      if (result.success) {
        setDispatchResult(result.dispatch);
        setMetrics(result.metrics);
        setActiveTab('results');
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Optimization failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetDispatch = async () => {
    try {
      await fetch(`${API_URL}/dispatch/reset`, { method: 'POST' });
      setDispatchResult(null);
      setMetrics(null);
      setSelectedBatch(null);
      setSimulationStep(0);
      setIsSimulating(false);
      setActiveTab('overview');
    } catch (err) {
      console.error('Reset failed:', err);
    }
  };

  // Simulation loop
  useEffect(() => {
    if (!isSimulating) return;
    
    const interval = setInterval(() => {
      setSimulationStep(prev => {
        if (prev >= 10) {
          setIsSimulating(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isSimulating]);

  if (loading && !data) {
    return (
      <div className="dispatch-dashboard">
        <div className="dispatch-loading">
          <div className="dispatch-loading-spinner"></div>
          <p>Loading dispatch data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dispatch-dashboard">
        <div className="dispatch-error">
          <AlertCircle size={48} />
          <h2>Connection Error</h2>
          <p>{error}</p>
          <button onClick={loadData} className="dispatch-btn primary">
            <RotateCcw size={18} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dispatch-dashboard">
      {/* Header */}
      <div className="dispatch-header">
        <div className="dispatch-header-left">
          <button className="dispatch-back-btn" onClick={onClose}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>🚀 Smart Dispatch Dashboard</h1>
            <p>AI-Powered Multi-Drop Delivery Optimization</p>
          </div>
        </div>
        <div className="dispatch-header-actions">
          {!dispatchResult ? (
            <button onClick={runOptimization} className="dispatch-btn primary" disabled={loading}>
              <Zap size={18} />
              {loading ? 'Optimizing...' : 'Run Optimization'}
            </button>
          ) : (
            <>
              <button 
                onClick={() => setIsSimulating(!isSimulating)} 
                className="dispatch-btn secondary"
              >
                {isSimulating ? <Pause size={18} /> : <Play size={18} />}
                {isSimulating ? 'Pause' : 'Simulate'}
              </button>
              <button onClick={resetDispatch} className="dispatch-btn outline">
                <RotateCcw size={18} /> Reset
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="dispatch-tabs">
        <button 
          className={`dispatch-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Package size={16} /> Data Overview
        </button>
        <button 
          className={`dispatch-tab ${activeTab === 'results' ? 'active' : ''}`}
          onClick={() => setActiveTab('results')}
          disabled={!dispatchResult}
        >
          <Route size={16} /> Dispatch Results
        </button>
        <button 
          className={`dispatch-tab ${activeTab === 'comparison' ? 'active' : ''}`}
          onClick={() => setActiveTab('comparison')}
          disabled={!metrics}
        >
          <TrendingUp size={16} /> Impact Analysis
        </button>
      </div>

      {/* Content */}
      <div className="dispatch-content">
        {activeTab === 'overview' && data && (
          <DataOverview data={data} />
        )}
        
        {activeTab === 'results' && dispatchResult && (
          <DispatchResults 
            dispatch={dispatchResult} 
            selectedBatch={selectedBatch}
            onSelectBatch={setSelectedBatch}
            simulationStep={simulationStep}
          />
        )}
        
        {activeTab === 'comparison' && metrics && (
          <ImpactAnalysis metrics={metrics} />
        )}
      </div>
    </div>
  );
}

// Data Overview Component
function DataOverview({ data }) {
  const ordersByZone = {};
  data.orders.forEach(order => {
    const zone = getZoneFromCoords(order.pickup_lat, order.pickup_lng, data.zones);
    ordersByZone[zone] = (ordersByZone[zone] || 0) + 1;
  });

  const couriersByType = {};
  data.couriers.forEach(courier => {
    couriersByType[courier.vehicle_type] = (couriersByType[courier.vehicle_type] || 0) + 1;
  });

  return (
    <div className="dispatch-overview">
      {/* Stats Cards */}
      <div className="dispatch-stats-grid">
        <div className="dispatch-stat-card">
          <div className="stat-icon orders">
            <Package size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{data.orders.length}</span>
            <span className="stat-label">Total Orders</span>
          </div>
        </div>
        
        <div className="dispatch-stat-card">
          <div className="stat-icon couriers">
            <Truck size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{data.couriers.length}</span>
            <span className="stat-label">Available Couriers</span>
          </div>
        </div>
        
        <div className="dispatch-stat-card">
          <div className="stat-icon zones">
            <MapPin size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{Object.keys(data.zones).length}</span>
            <span className="stat-label">Delivery Zones</span>
          </div>
        </div>
        
        <div className="dispatch-stat-card">
          <div className="stat-icon time">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">30 min</span>
            <span className="stat-label">Time Window</span>
          </div>
        </div>
      </div>

      {/* Zone Distribution */}
      <div className="dispatch-section">
        <h3>📍 Orders by Zone</h3>
        <div className="zone-distribution">
          {Object.entries(ordersByZone).map(([zone, count]) => (
            <div key={zone} className="zone-bar">
              <div className="zone-info">
                <span className="zone-name">{data.zones[zone]?.name || zone}</span>
                <span className="zone-count">{count} orders</span>
              </div>
              <div className="zone-progress">
                <div 
                  className="zone-progress-fill" 
                  style={{ width: `${(count / data.orders.length) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Courier Fleet */}
      <div className="dispatch-section">
        <h3>🚗 Courier Fleet</h3>
        <div className="fleet-grid">
          {Object.entries(couriersByType).map(([type, count]) => (
            <div key={type} className="fleet-card">
              <div className="fleet-icon">
                {type === 'car' ? '🚗' : type === 'motorbike' ? '🏍️' : '🚲'}
              </div>
              <div className="fleet-info">
                <span className="fleet-type">{type}</span>
                <span className="fleet-count">{count} available</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sample Orders Table */}
      <div className="dispatch-section">
        <h3>📋 Sample Orders (First 10)</h3>
        <div className="orders-table-container">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Time</th>
                <th>Restaurant</th>
                <th>Drop Area</th>
                <th>Est. Time</th>
              </tr>
            </thead>
            <tbody>
              {data.orders.slice(0, 10).map(order => (
                <tr key={order.order_id}>
                  <td><code>{order.order_id}</code></td>
                  <td>{order.created_time}</td>
                  <td>{order.pickup_restaurant}</td>
                  <td>{order.dropoff_area}</td>
                  <td>{order.estimated_delivery_time_min} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Dispatch Results Component
function DispatchResults({ dispatch, selectedBatch, onSelectBatch, simulationStep }) {
  return (
    <div className="dispatch-results">
      {/* Summary */}
      <div className="results-summary">
        <div className="summary-stat">
          <CheckCircle size={20} className="success" />
          <span>{dispatch.summary.assignedOrders} / {dispatch.summary.totalOrders} orders assigned</span>
        </div>
        <div className="summary-stat">
          <Route size={20} />
          <span>{dispatch.summary.totalBatches} delivery batches created</span>
        </div>
        <div className="summary-stat">
          <Users size={20} />
          <span>{dispatch.summary.couriersUsed} couriers deployed</span>
        </div>
        <div className="summary-stat">
          <Zap size={20} />
          <span>Processed in {dispatch.summary.processingTimeMs}ms</span>
        </div>
      </div>

      {/* Batches Grid */}
      <div className="batches-container">
        <h3>🚚 Delivery Batches</h3>
        <div className="batches-grid">
          {dispatch.batches.map((batch, idx) => {
            const isActive = simulationStep > 0 && idx < simulationStep * 2;
            const isComplete = simulationStep > 0 && idx < (simulationStep - 1) * 2;
            
            return (
              <div 
                key={batch.batchId}
                className={`batch-card ${selectedBatch?.batchId === batch.batchId ? 'selected' : ''} ${isActive ? 'active' : ''} ${isComplete ? 'complete' : ''}`}
                onClick={() => onSelectBatch(batch)}
              >
                <div className="batch-header">
                  <span className="batch-id">{batch.batchId}</span>
                  <span className={`batch-status ${isComplete ? 'complete' : isActive ? 'active' : ''}`}>
                    {isComplete ? '✓ Delivered' : isActive ? '🚚 En Route' : 'Pending'}
                  </span>
                </div>
                
                <div className="batch-zone">
                  <MapPin size={14} />
                  {batch.zoneName}
                </div>
                
                <div className="batch-stats">
                  <div className="batch-stat">
                    <Package size={14} />
                    <span>{batch.stats.orderCount} orders</span>
                  </div>
                  <div className="batch-stat">
                    <Route size={14} />
                    <span>{batch.stats.totalDistance} km</span>
                  </div>
                  <div className="batch-stat">
                    <Clock size={14} />
                    <span>~{Math.round(batch.stats.avgDeliveryTime)} min</span>
                  </div>
                </div>
                
                <div className="batch-courier">
                  <span className="courier-vehicle">
                    {batch.courier.vehicleType === 'car' ? '🚗' : batch.courier.vehicleType === 'motorbike' ? '🏍️' : '🚲'}
                  </span>
                  <span>{batch.courier.id}</span>
                </div>

                <ChevronRight size={16} className="batch-arrow" />
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Batch Details */}
      {selectedBatch && (
        <div className="batch-details">
          <h3>📦 Batch Details: {selectedBatch.batchId}</h3>
          
          <div className="batch-route">
            <h4>Delivery Route</h4>
            <div className="route-visualization">
              <div className="route-start">
                <div className="route-node courier">🚚</div>
                <span>Courier Start</span>
              </div>
              
              {selectedBatch.orders.map((order, idx) => (
                <div key={order.order_id} className="route-stop">
                  <div className="route-line"></div>
                  <div className="route-node pickup">📍</div>
                  <div className="route-info">
                    <strong>{order.pickup_restaurant}</strong>
                    <span>→ {order.dropoff_area}</span>
                    <span className="eta">ETA: {order.eta?.estimatedArrival || 'N/A'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="batch-orders-table">
            <h4>Orders in Batch</h4>
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Restaurant</th>
                  <th>Drop-off</th>
                  <th>Position</th>
                  <th>ETA</th>
                </tr>
              </thead>
              <tbody>
                {selectedBatch.orders.map(order => (
                  <tr key={order.order_id}>
                    <td><code>{order.order_id}</code></td>
                    <td>{order.pickup_restaurant}</td>
                    <td>{order.dropoff_area}</td>
                    <td>#{order.eta?.dropPosition || '-'} of {order.eta?.totalStops || '-'}</td>
                    <td>{order.eta?.estimatedDeliveryTime || '-'} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Impact Analysis Component
function ImpactAnalysis({ metrics }) {
  const { baseline, optimized, comparison } = metrics;

  return (
    <div className="impact-analysis">
      {/* Hero Improvement */}
      <div className="impact-hero">
        <div className="impact-hero-content">
          <h2>🎯 Optimization Impact</h2>
          <p>Comparing baseline (1:1 assignment) vs Smart Batching</p>
        </div>
        <div className="impact-hero-stats">
          <div className="hero-stat">
            <span className="hero-value">{comparison.distanceReduction}</span>
            <span className="hero-label">Distance Saved</span>
          </div>
          <div className="hero-stat">
            <span className="hero-value">{comparison.tripReduction}</span>
            <span className="hero-label">Fewer Trips</span>
          </div>
          <div className="hero-stat eco">
            <span className="hero-value">{comparison.co2SavedKg}</span>
            <span className="hero-label">CO₂ Reduced</span>
          </div>
        </div>
      </div>

      {/* Comparison Cards */}
      <div className="comparison-grid">
        <div className="comparison-card baseline">
          <h3>📊 Baseline Approach</h3>
          <p className="approach-desc">1 courier per order, nearest assignment</p>
          
          <div className="comparison-metrics">
            <div className="metric-row">
              <span className="metric-label">Total Trips</span>
              <span className="metric-value">{baseline.totalTrips}</span>
            </div>
            <div className="metric-row">
              <span className="metric-label">Total Distance</span>
              <span className="metric-value">{baseline.totalDistanceKm} km</span>
            </div>
            <div className="metric-row">
              <span className="metric-label">Avg Delivery Time</span>
              <span className="metric-value">{baseline.avgDeliveryTimeMin} min</span>
            </div>
            <div className="metric-row">
              <span className="metric-label">Orders per Courier</span>
              <span className="metric-value">{baseline.ordersPerCourier}</span>
            </div>
          </div>
        </div>

        <div className="comparison-card optimized">
          <h3>🚀 Smart Batching</h3>
          <p className="approach-desc">Zone clustering + multi-drop routes</p>
          
          <div className="comparison-metrics">
            <div className="metric-row improved">
              <span className="metric-label">Total Batches</span>
              <span className="metric-value">{optimized.totalBatches}</span>
              <TrendingDown size={16} className="improvement-icon" />
            </div>
            <div className="metric-row improved">
              <span className="metric-label">Total Distance</span>
              <span className="metric-value">{optimized.totalDistanceKm} km</span>
              <TrendingDown size={16} className="improvement-icon" />
            </div>
            <div className="metric-row improved">
              <span className="metric-label">Avg Delivery Time</span>
              <span className="metric-value">{optimized.avgDeliveryTimeMin} min</span>
              <TrendingDown size={16} className="improvement-icon" />
            </div>
            <div className="metric-row improved">
              <span className="metric-label">Orders per Courier</span>
              <span className="metric-value">{optimized.ordersPerCourier}</span>
              <TrendingUp size={16} className="improvement-icon" />
            </div>
          </div>
        </div>
      </div>

      {/* Savings Summary */}
      <div className="savings-summary">
        <h3>💰 Cost & Environmental Savings</h3>
        <div className="savings-grid">
          <div className="saving-card">
            <DollarSign size={32} />
            <div className="saving-content">
              <span className="saving-value">{comparison.costSavedQR} QR</span>
              <span className="saving-label">Total Cost Saved</span>
            </div>
          </div>
          <div className="saving-card">
            <Target size={32} />
            <div className="saving-content">
              <span className="saving-value">{comparison.costPerOrderReduction}</span>
              <span className="saving-label">Saved per Order</span>
            </div>
          </div>
          <div className="saving-card eco">
            <Leaf size={32} />
            <div className="saving-content">
              <span className="saving-value">{comparison.co2SavedKg}</span>
              <span className="saving-label">CO₂ Emissions Reduced</span>
            </div>
          </div>
          <div className="saving-card">
            <Users size={32} />
            <div className="saving-content">
              <span className="saving-value">{comparison.courierEfficiencyGain}</span>
              <span className="saving-label">Courier Efficiency Gain</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scalability Note */}
      <div className="scalability-note">
        <h3>📈 Scalability Impact</h3>
        <p>
          As order volume increases, the Smart Batching algorithm delivers <strong>exponentially better results</strong>:
        </p>
        <ul>
          <li><strong>More batching opportunities:</strong> Higher density = more orders can share routes</li>
          <li><strong>Better courier utilization:</strong> Fewer idle couriers, more deliveries per shift</li>
          <li><strong>Reduced support load:</strong> Proactive ETAs reduce "where's my order?" calls</li>
          <li><strong>Lower cost per order:</strong> Fixed costs spread across more deliveries</li>
        </ul>
      </div>
    </div>
  );
}

// Helper function to determine zone from coordinates
function getZoneFromCoords(lat, lng, zones) {
  for (const [zoneId, zone] of Object.entries(zones)) {
    const dist = Math.sqrt(
      Math.pow(lat - zone.center.lat, 2) + 
      Math.pow(lng - zone.center.lng, 2)
    ) * 111; // Rough km conversion
    
    if (dist < zone.radius) {
      return zoneId;
    }
  }
  return 'other';
}
