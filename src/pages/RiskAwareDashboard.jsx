import { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  TrendingDown, 
  Clock, 
  Truck, 
  Activity,
  Bell,
  BarChart3,
  Zap,
  Shield,
  Users,
  ArrowLeft,
  Play,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import './RiskAwareDashboard.css';

const API_BASE = 'http://localhost:3001/api/dispatch';

export default function RiskAwareDashboard({ onClose }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Data states
  const [riskData, setRiskData] = useState(null);
  const [simulationData, setSimulationData] = useState(null);
  const [alertsData, setAlertsData] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Load initial data
  useEffect(() => {
    loadRiskAnalysis();
  }, []);
  
  const loadRiskAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/risk/orders`);
      const data = await res.json();
      if (data.success) {
        setRiskData(data);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to load risk analysis');
    }
    setLoading(false);
  };
  
  const runSimulation = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/simulation/monte-carlo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ detailed: false })
      });
      const data = await res.json();
      if (data.success) {
        setSimulationData(data.simulation);
        setActiveTab('simulation');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to run simulation');
    }
    setLoading(false);
  };
  
  const loadAlerts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/proactive-alerts`);
      const data = await res.json();
      if (data.success) {
        setAlertsData(data);
        setActiveTab('alerts');
      }
    } catch (err) {
      setError('Failed to load alerts');
    }
    setLoading(false);
  };
  
  const getRiskColor = (level) => {
    const colors = {
      low: '#22c55e',
      medium: '#eab308',
      high: '#f97316',
      critical: '#ef4444',
      extreme: '#dc2626'
    };
    return colors[level] || '#6b7280';
  };
  
  const getRiskBg = (level) => {
    const colors = {
      low: 'rgba(34, 197, 94, 0.1)',
      medium: 'rgba(234, 179, 8, 0.1)',
      high: 'rgba(249, 115, 22, 0.1)',
      critical: 'rgba(239, 68, 68, 0.1)',
      extreme: 'rgba(220, 38, 38, 0.2)'
    };
    return colors[level] || 'rgba(107, 114, 128, 0.1)';
  };

  return (
    <div className="risk-dashboard">
      {/* Header */}
      <header className="risk-header">
        <div className="risk-header-left">
          <button className="back-btn" onClick={onClose}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>🎯 Delay-Risk-Aware Dispatch</h1>
            <p>Optimizing P(late {'>'} SLA), not just average ETA</p>
          </div>
        </div>
        <div className="risk-header-actions">
          <button className="action-btn secondary" onClick={loadRiskAnalysis} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'spinning' : ''} />
            Refresh
          </button>
          <button className="action-btn primary" onClick={runSimulation} disabled={loading}>
            <Play size={16} />
            Run Simulation
          </button>
        </div>
      </header>
      
      {/* Tab Navigation */}
      <nav className="risk-tabs">
        <button 
          className={`risk-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Activity size={18} />
          Risk Overview
        </button>
        <button 
          className={`risk-tab ${activeTab === 'simulation' ? 'active' : ''}`}
          onClick={() => simulationData ? setActiveTab('simulation') : runSimulation()}
        >
          <BarChart3 size={18} />
          Monte Carlo Sim
        </button>
        <button 
          className={`risk-tab ${activeTab === 'alerts' ? 'active' : ''}`}
          onClick={loadAlerts}
        >
          <Bell size={18} />
          Proactive Alerts
        </button>
        <button 
          className={`risk-tab ${activeTab === 'logic' ? 'active' : ''}`}
          onClick={() => setActiveTab('logic')}
        >
          <Zap size={18} />
          Dispatch Logic
        </button>
      </nav>
      
      {error && (
        <div className="error-banner">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}
      
      {/* Content */}
      <main className="risk-content">
        {activeTab === 'overview' && riskData && (
          <RiskOverview 
            data={riskData} 
            onSelectOrder={setSelectedOrder}
            getRiskColor={getRiskColor}
            getRiskBg={getRiskBg}
          />
        )}
        
        {activeTab === 'simulation' && simulationData && (
          <SimulationResults data={simulationData} />
        )}
        
        {activeTab === 'alerts' && alertsData && (
          <ProactiveAlerts data={alertsData} getRiskColor={getRiskColor} />
        )}
        
        {activeTab === 'logic' && (
          <DispatchLogicExplainer />
        )}
        
        {loading && !riskData && (
          <div className="loading-state">
            <div className="spinner" />
            <p>Analyzing delay risks...</p>
          </div>
        )}
      </main>
      
      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderRiskDetail 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)}
          getRiskColor={getRiskColor}
        />
      )}
    </div>
  );
}

function RiskOverview({ data, onSelectOrder, getRiskColor, getRiskBg }) {
  const { risks, summary, slaThresholds } = data;
  
  return (
    <div className="risk-overview">
      {/* Summary Cards */}
      <div className="risk-summary-grid">
        <div className="summary-card">
          <div className="summary-icon" style={{ background: 'rgba(34, 197, 94, 0.1)' }}>
            <Shield size={24} color="#22c55e" />
          </div>
          <div className="summary-content">
            <span className="summary-value">{summary.lowRisk + summary.mediumRisk}</span>
            <span className="summary-label">Safe Orders</span>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="summary-icon" style={{ background: 'rgba(249, 115, 22, 0.1)' }}>
            <AlertTriangle size={24} color="#f97316" />
          </div>
          <div className="summary-content">
            <span className="summary-value">{summary.highRisk}</span>
            <span className="summary-label">High Risk</span>
          </div>
        </div>
        
        <div className="summary-card critical">
          <div className="summary-icon" style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
            <XCircle size={24} color="#ef4444" />
          </div>
          <div className="summary-content">
            <span className="summary-value">{summary.criticalRisk + summary.extremeRisk}</span>
            <span className="summary-label">Critical/Extreme</span>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="summary-icon" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
            <Activity size={24} color="#6366f1" />
          </div>
          <div className="summary-content">
            <span className="summary-value">{summary.avgRiskScore}</span>
            <span className="summary-label">Avg Risk Score</span>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="summary-icon" style={{ background: 'rgba(236, 72, 153, 0.1)' }}>
            <Clock size={24} color="#ec4899" />
          </div>
          <div className="summary-content">
            <span className="summary-value">{Math.round(summary.avgPLate * 100)}%</span>
            <span className="summary-label">Avg P(Late)</span>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="summary-icon" style={{ background: 'rgba(14, 165, 233, 0.1)' }}>
            <Users size={24} color="#0ea5e9" />
          </div>
          <div className="summary-content">
            <span className="summary-value">{summary.totalOrders}</span>
            <span className="summary-label">Total Orders</span>
          </div>
        </div>
      </div>
      
      {/* SLA Thresholds */}
      <div className="sla-info">
        <h3>📊 SLA Thresholds</h3>
        <div className="sla-bars">
          <div className="sla-bar">
            <span>Target</span>
            <div className="sla-value safe">{slaThresholds.target} min</div>
          </div>
          <div className="sla-bar">
            <span>Warning</span>
            <div className="sla-value warning">{slaThresholds.warning} min</div>
          </div>
          <div className="sla-bar">
            <span>Critical</span>
            <div className="sla-value critical">{slaThresholds.critical} min</div>
          </div>
          <div className="sla-bar">
            <span>Extreme</span>
            <div className="sla-value extreme">{slaThresholds.extreme} min</div>
          </div>
        </div>
      </div>
      
      {/* Risk Distribution Chart */}
      <div className="risk-distribution">
        <h3>📈 Risk Score Distribution</h3>
        <div className="distribution-bars">
          {['low', 'medium', 'high', 'critical', 'extreme'].map(level => {
            const count = summary[`${level}Risk`];
            const pct = (count / summary.totalOrders) * 100;
            return (
              <div key={level} className="dist-bar-container">
                <div className="dist-label">{level}</div>
                <div className="dist-bar-wrapper">
                  <div 
                    className="dist-bar"
                    style={{ 
                      width: `${Math.max(pct, 2)}%`,
                      background: getRiskColor(level)
                    }}
                  />
                </div>
                <div className="dist-count">{count}</div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Order List */}
      <div className="risk-orders">
        <h3>🚨 Orders by Risk (Highest First)</h3>
        <div className="orders-table">
          <div className="table-header">
            <span>Order ID</span>
            <span>Risk Score</span>
            <span>P(Late)</span>
            <span>ETA Range</span>
            <span>Status</span>
            <span>Top Factor</span>
          </div>
          {risks.slice(0, 15).map(risk => (
            <div 
              key={risk.orderId} 
              className="table-row"
              style={{ background: getRiskBg(risk.riskLevel) }}
              onClick={() => onSelectOrder(risk)}
            >
              <span className="order-id">{risk.orderId}</span>
              <span className="risk-score" style={{ color: getRiskColor(risk.riskLevel) }}>
                {risk.score}
              </span>
              <span className="p-late">{Math.round(risk.p_late * 100)}%</span>
              <span className="eta-range">
                {risk.eta.optimistic}-{risk.eta.pessimistic} min
              </span>
              <span className={`sla-status ${risk.slaStatus}`}>
                {risk.slaStatus.replace('_', ' ')}
              </span>
              <span className="top-factor">
                {getTopFactor(risk.factors)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getTopFactor(factors) {
  const entries = Object.entries(factors).filter(([_, v]) => v > 0);
  if (entries.length === 0) return '-';
  entries.sort((a, b) => b[1] - a[1]);
  const [name, value] = entries[0];
  const labels = {
    merchantPrepVariance: 'Prep variance',
    timeSinceCreation: 'Queue time',
    courierLoadFactor: 'Courier load',
    distanceOverlap: 'Route overlap',
    vehicleTypeMismatch: 'Vehicle',
    trafficTimeWindow: 'Traffic'
  };
  return `${labels[name] || name}: ${Math.round(value)}`;
}

function SimulationResults({ data }) {
  const { baseline, optimized, comparison, config } = data;
  
  return (
    <div className="simulation-results">
      <div className="sim-header">
        <h2>🎲 Monte Carlo Simulation Results</h2>
        <p>{config.numRuns} iterations × {config.ordersPerRun} orders</p>
      </div>
      
      {/* Key Comparison */}
      <div className="comparison-grid">
        <ComparisonCard
          title="Extreme Delays (>45min)"
          baseline={`${baseline.extremeDelays.percentOfOrders.toFixed(1)}%`}
          optimized={`${optimized.extremeDelays.percentOfOrders.toFixed(1)}%`}
          improvement={comparison.extremeDelayReduction.percentReduction}
          icon={<AlertTriangle />}
          goodIfLower
        />
        <ComparisonCard
          title="Support Tickets"
          baseline={`${baseline.supportTriggers.meanPerRun.toFixed(1)}/batch`}
          optimized={`${optimized.supportTriggers.meanPerRun.toFixed(1)}/batch`}
          improvement={comparison.supportTicketReduction.percentReduction}
          icon={<Bell />}
          goodIfLower
        />
        <ComparisonCard
          title="P95 Delivery Time"
          baseline={`${baseline.deliveryTime.p95.toFixed(0)} min`}
          optimized={`${optimized.deliveryTime.p95.toFixed(0)} min`}
          improvement={comparison.deliveryTimeReduction.p95Reduction}
          icon={<Clock />}
          goodIfLower
        />
        <ComparisonCard
          title="Late Orders (>30min)"
          baseline={`${baseline.lateOrders.percentOfOrders.toFixed(1)}%`}
          optimized={`${optimized.lateOrders.percentOfOrders.toFixed(1)}%`}
          improvement={comparison.lateOrderReduction.percentReduction}
          icon={<XCircle />}
          goodIfLower
        />
      </div>
      
      {/* Distribution Visualization */}
      <div className="distribution-section">
        <h3>📊 Delivery Time Distribution</h3>
        <div className="dual-dist">
          <DistributionChart 
            label="Baseline" 
            data={baseline.deliveryTime}
            color="#ef4444"
          />
          <DistributionChart 
            label="Risk-Aware" 
            data={optimized.deliveryTime}
            color="#22c55e"
          />
        </div>
      </div>
      
      {/* Key Insight */}
      <div className="insight-box">
        <Zap size={24} />
        <div>
          <h4>Key Insight</h4>
          <p>
            Risk-aware dispatch reduces <strong>extreme delays by {comparison.extremeDelayReduction.percentReduction}</strong> and 
            prevents approximately <strong>{comparison.supportTicketReduction.estimatedTicketsAvoided} support tickets per month</strong>.
            The P99 delivery time drops from {baseline.deliveryTime.p99.toFixed(0)}min to {optimized.deliveryTime.p99.toFixed(0)}min.
          </p>
        </div>
      </div>
    </div>
  );
}

function ComparisonCard({ title, baseline, optimized, improvement, icon, goodIfLower }) {
  const isImprovement = improvement && improvement.startsWith('-') === goodIfLower || 
                        (goodIfLower && parseFloat(improvement) > 0);
  
  return (
    <div className={`comparison-card ${isImprovement ? 'improved' : ''}`}>
      <div className="comp-icon">{icon}</div>
      <h4>{title}</h4>
      <div className="comp-values">
        <div className="comp-baseline">
          <span className="comp-label">Baseline</span>
          <span className="comp-value">{baseline}</span>
        </div>
        <div className="comp-arrow">→</div>
        <div className="comp-optimized">
          <span className="comp-label">Optimized</span>
          <span className="comp-value">{optimized}</span>
        </div>
      </div>
      {improvement && (
        <div className={`comp-improvement ${isImprovement ? 'positive' : 'negative'}`}>
          {isImprovement ? <TrendingDown size={14} /> : <AlertTriangle size={14} />}
          {improvement}
        </div>
      )}
    </div>
  );
}

function DistributionChart({ label, data, color }) {
  return (
    <div className="dist-chart">
      <h4 style={{ color }}>{label}</h4>
      <div className="dist-stats">
        <div className="dist-stat">
          <span>Mean</span>
          <strong>{data.mean.toFixed(1)} min</strong>
        </div>
        <div className="dist-stat">
          <span>Median</span>
          <strong>{data.median.toFixed(1)} min</strong>
        </div>
        <div className="dist-stat">
          <span>P90</span>
          <strong>{data.p90.toFixed(1)} min</strong>
        </div>
        <div className="dist-stat">
          <span>P95</span>
          <strong>{data.p95.toFixed(1)} min</strong>
        </div>
        <div className="dist-stat">
          <span>P99</span>
          <strong>{data.p99.toFixed(1)} min</strong>
        </div>
        <div className="dist-stat">
          <span>StdDev</span>
          <strong>±{data.stddev.toFixed(1)}</strong>
        </div>
      </div>
      <div className="dist-visual">
        <div className="dist-range" style={{ borderColor: color }}>
          <div className="range-marker p10" style={{ left: `${(data.min / data.max) * 100}%` }}>
            <span>{data.min.toFixed(0)}</span>
          </div>
          <div 
            className="range-fill" 
            style={{ 
              left: `${(data.p10 / data.max) * 100}%`,
              width: `${((data.p90 - data.p10) / data.max) * 100}%`,
              background: color,
              opacity: 0.3
            }}
          />
          <div className="range-marker median" style={{ left: `${(data.median / data.max) * 100}%`, borderColor: color }}>
            <span>{data.median.toFixed(0)}</span>
          </div>
          <div className="range-marker p90" style={{ left: `${(data.p90 / data.max) * 100}%` }}>
            <span>{data.p90.toFixed(0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProactiveAlerts({ data, getRiskColor }) {
  const { alerts, summary } = data;
  
  return (
    <div className="proactive-alerts">
      <div className="alerts-header">
        <h2>🔔 Proactive Support Triggers</h2>
        <p>Alerts generated BEFORE customers complain</p>
      </div>
      
      {/* Alert Summary */}
      <div className="alerts-summary">
        <div className="alert-stat critical">
          <span className="stat-value">{summary.critical}</span>
          <span className="stat-label">Critical</span>
        </div>
        <div className="alert-stat high">
          <span className="stat-value">{summary.high}</span>
          <span className="stat-label">High Priority</span>
        </div>
        <div className="alert-stat medium">
          <span className="stat-value">{summary.medium}</span>
          <span className="stat-label">Medium</span>
        </div>
        <div className="alert-stat">
          <span className="stat-value">{summary.proactiveCommsPending}</span>
          <span className="stat-label">Comms Pending</span>
        </div>
        <div className="alert-stat">
          <span className="stat-value">{summary.compensationCandidates}</span>
          <span className="stat-label">Compensation</span>
        </div>
      </div>
      
      {/* Alert List */}
      <div className="alerts-list">
        {alerts.length === 0 ? (
          <div className="no-alerts">
            <CheckCircle size={48} color="#22c55e" />
            <p>No proactive alerts needed - all orders within acceptable risk</p>
          </div>
        ) : (
          alerts.map((alert, idx) => (
            <div key={idx} className={`alert-card ${alert.priority}`}>
              <div className="alert-header">
                <span className={`alert-type ${alert.triggerType.toLowerCase()}`}>
                  {alert.triggerType.replace(/_/g, ' ')}
                </span>
                <span className="alert-order">{alert.orderId}</span>
              </div>
              
              <div className="alert-body">
                <div className="alert-message">
                  <h4>Customer Message:</h4>
                  <div className="message-preview">
                    <strong>{alert.customerMessage.title}</strong>
                    <p>{alert.customerMessage.body}</p>
                  </div>
                </div>
                
                <div className="alert-internal">
                  <h4>Internal Alert:</h4>
                  <p>{alert.internalAlert.message}</p>
                </div>
                
                <div className="alert-action">
                  <span className="action-label">Suggested Action:</span>
                  <span className="action-value">{alert.suggestedAction}</span>
                </div>
              </div>
              
              <div className="alert-risk">
                <span>Risk Score: <strong style={{ color: getRiskColor(alert.riskDetails.riskLevel) }}>
                  {alert.riskDetails.score}
                </strong></span>
                <span>P(Late): <strong>{Math.round(alert.riskDetails.p_late * 100)}%</strong></span>
                <span>ETA: <strong>{alert.riskDetails.eta.expected}-{alert.riskDetails.eta.pessimistic} min</strong></span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function DispatchLogicExplainer() {
  return (
    <div className="dispatch-logic">
      <h2>⚡ Delay-Risk-Aware Dispatch Logic</h2>
      
      <div className="logic-section">
        <h3>🎯 Core Innovation</h3>
        <p>
          Every order has a <strong>continuously updated delay risk score</strong>. 
          Batching and courier assignment decisions optimize to minimize <code>P(late {'>'} SLA)</code>, 
          not just average ETA.
        </p>
      </div>
      
      <div className="logic-section">
        <h3>📊 Risk Score Components</h3>
        <div className="factor-grid">
          <div className="factor-card">
            <h4>Merchant Prep Variance (25%)</h4>
            <p>High-variance restaurants increase delay risk. Fast food = low variance, fine dining = high variance.</p>
          </div>
          <div className="factor-card">
            <h4>Time Since Creation (25%)</h4>
            <p>Orders aging in queue have exponentially increasing risk. Prioritize older orders.</p>
          </div>
          <div className="factor-card">
            <h4>Courier Load Factor (20%)</h4>
            <p>More orders per courier = higher risk per order. Avoid overloading.</p>
          </div>
          <div className="factor-card">
            <h4>Distance Overlap (15%)</h4>
            <p>Poor route fit increases risk. Orders should share pickup/dropoff zones.</p>
          </div>
          <div className="factor-card">
            <h4>Vehicle Type (10%)</h4>
            <p>Wrong vehicle for conditions increases risk. Bikes favored in traffic.</p>
          </div>
          <div className="factor-card">
            <h4>Traffic Window (5%)</h4>
            <p>Rush hours (7-9am, 5-8pm) multiply delay risk.</p>
          </div>
        </div>
      </div>
      
      <div className="logic-section">
        <h3>🔄 Dynamic Batching Rules</h3>
        <div className="rules-list">
          <div className="rule">
            <CheckCircle size={18} color="#22c55e" />
            <span><strong>Batch if:</strong> P(late) stays below 30% for both orders AND risk score stays below 60</span>
          </div>
          <div className="rule">
            <XCircle size={18} color="#ef4444" />
            <span><strong>Don't batch if:</strong> Drop-off distance {'>'} 3km OR pickup distance {'>'} 2km</span>
          </div>
          <div className="rule">
            <AlertCircle size={18} color="#f97316" />
            <span><strong>De-batch if:</strong> Any order reaches critical risk ({'>'}80) OR P(late) {'>'} 60%</span>
          </div>
        </div>
      </div>
      
      <div className="logic-section">
        <h3>🚴 Courier Matching (Beyond Nearest Distance)</h3>
        <ol className="matching-steps">
          <li><strong>Distance score:</strong> Base score from proximity to pickup (closer = higher)</li>
          <li><strong>Capacity factor:</strong> Score reduced if courier near capacity limit</li>
          <li><strong>Vehicle suitability:</strong> Bikes favored in traffic, cars penalized</li>
          <li><strong>Existing batch risk:</strong> Don't add to already-risky batches</li>
          <li><strong>Historical performance:</strong> On-time rate bonus (simulated)</li>
        </ol>
      </div>
      
      <div className="logic-section">
        <h3>📱 Proactive Communication Triggers</h3>
        <table className="trigger-table">
          <thead>
            <tr>
              <th>Condition</th>
              <th>Action</th>
              <th>Message Type</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>P(late) {'>'} 50%</td>
              <td>ETA Update</td>
              <td>Informative</td>
            </tr>
            <tr>
              <td>P(late) {'>'} 70%</td>
              <td>Proactive Delay Warning</td>
              <td>Apologetic</td>
            </tr>
            <tr>
              <td>ETA P95 {'>'} 45min</td>
              <td>Compensation Offer</td>
              <td>Apologetic + Credit</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrderRiskDetail({ order, onClose, getRiskColor }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="order-detail-modal" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>
        
        <h2>Order Risk Analysis</h2>
        <h3 style={{ color: getRiskColor(order.riskLevel) }}>{order.orderId}</h3>
        
        <div className="detail-grid">
          <div className="detail-item">
            <span>Risk Score</span>
            <strong style={{ color: getRiskColor(order.riskLevel), fontSize: '2rem' }}>
              {order.score}
            </strong>
          </div>
          <div className="detail-item">
            <span>Risk Level</span>
            <strong className={`risk-badge ${order.riskLevel}`}>{order.riskLevel}</strong>
          </div>
          <div className="detail-item">
            <span>P(Late)</span>
            <strong>{Math.round(order.p_late * 100)}%</strong>
          </div>
          <div className="detail-item">
            <span>SLA Status</span>
            <strong className={`sla-badge ${order.slaStatus}`}>
              {order.slaStatus.replace('_', ' ')}
            </strong>
          </div>
        </div>
        
        <div className="eta-section">
          <h4>ETA Distribution</h4>
          <div className="eta-range-visual">
            <span className="eta-val optimistic">{order.eta.optimistic} min</span>
            <div className="eta-bar">
              <div className="eta-expected" style={{ left: `${((order.eta.expected - order.eta.optimistic) / (order.eta.pessimistic - order.eta.optimistic)) * 100}%` }}>
                {order.eta.expected}
              </div>
            </div>
            <span className="eta-val pessimistic">{order.eta.pessimistic} min</span>
          </div>
          <p className="eta-p95">P95: {order.eta.p95} min</p>
        </div>
        
        <div className="factors-section">
          <h4>Risk Factors Breakdown</h4>
          {Object.entries(order.factors).map(([key, value]) => (
            <div key={key} className="factor-row">
              <span>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
              <div className="factor-bar-wrapper">
                <div 
                  className="factor-bar" 
                  style={{ 
                    width: `${value}%`,
                    background: value > 60 ? '#ef4444' : value > 30 ? '#f97316' : '#22c55e'
                  }}
                />
              </div>
              <span>{Math.round(value)}</span>
            </div>
          ))}
        </div>
        
        {order.recommendations.length > 0 && (
          <div className="recommendations-section">
            <h4>Recommendations</h4>
            {order.recommendations.map((rec, idx) => (
              <div key={idx} className={`rec-item ${rec.priority}`}>
                <span className="rec-action">{rec.action}</span>
                <span className="rec-message">{rec.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
