import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, RefreshCw, Users, Truck, Headphones, AlertTriangle,
  MessageSquare, Bell, TrendingDown, DollarSign, Shield, Brain,
  ChevronRight, Clock, CheckCircle, XCircle, Zap, Heart, Target,
  Smartphone, Send, Volume2, VolumeX, Eye, ArrowRight
} from 'lucide-react';
import './OpsOrchestratorDashboard.css';

const API_BASE = 'http://localhost:3001/api/dispatch';

export default function OpsOrchestratorDashboard({ onClose }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Data states
  const [overview, setOverview] = useState(null);
  const [ticketImpact, setTicketImpact] = useState(null);
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [scenarioResult, setScenarioResult] = useState(null);
  
  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewRes, ticketRes] = await Promise.all([
        fetch(`${API_BASE}/orchestrator/overview`),
        fetch(`${API_BASE}/orchestrator/ticket-impact`)
      ]);
      
      const overviewData = await overviewRes.json();
      const ticketData = await ticketRes.json();
      
      if (overviewData.success) setOverview(overviewData);
      if (ticketData.success) setTicketImpact(ticketData);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const runScenario = async (scenario) => {
    setSelectedScenario(scenario);
    try {
      const res = await fetch(`${API_BASE}/orchestrator/simulate-scenario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scenario)
      });
      const data = await res.json();
      if (data.success) setScenarioResult(data);
    } catch (err) {
      console.error('Scenario error:', err);
    }
  };
  
  const tabs = [
    { id: 'overview', label: 'System Overview', icon: Brain },
    { id: 'customer', label: 'Customer Intelligence', icon: Users },
    { id: 'courier', label: 'Courier Intelligence', icon: Truck },
    { id: 'ops', label: 'Ops Signals', icon: Headphones },
    { id: 'tickets', label: 'Ticket Suppression', icon: TrendingDown },
    { id: 'artifacts', label: 'Product Artifacts', icon: Smartphone }
  ];
  
  return (
    <div className="ops-dashboard">
      {/* Header */}
      <header className="ops-header">
        <div className="ops-header-left">
          <button className="back-btn" onClick={() => navigate('/')}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>🧠 AI Operations Orchestrator</h1>
            <p>Unified Intelligence for Customers, Couriers & Operations</p>
          </div>
        </div>
        <div className="ops-header-actions">
          <button className="action-btn secondary" onClick={loadData} disabled={loading}>
            <RefreshCw size={18} className={loading ? 'spinning' : ''} />
            Refresh
          </button>
        </div>
      </header>
      
      {/* Tabs */}
      <nav className="ops-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`ops-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </nav>
      
      {/* Error Banner */}
      {error && (
        <div className="error-banner">
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}
      
      {/* Content */}
      <main className="ops-content">
        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading orchestrator data...</p>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && <OverviewTab overview={overview} ticketImpact={ticketImpact} />}
            {activeTab === 'customer' && <CustomerTab overview={overview} runScenario={runScenario} scenarioResult={scenarioResult} />}
            {activeTab === 'courier' && <CourierTab overview={overview} />}
            {activeTab === 'ops' && <OpsTab overview={overview} />}
            {activeTab === 'tickets' && <TicketsTab ticketImpact={ticketImpact} />}
            {activeTab === 'artifacts' && <ArtifactsTab />}
          </>
        )}
      </main>
    </div>
  );
}

// ============================================================================
// OVERVIEW TAB
// ============================================================================

function OverviewTab({ overview, ticketImpact }) {
  if (!overview) return <div className="empty-state">No data available</div>;
  
  return (
    <div className="overview-tab">
      {/* Hero Stats */}
      <div className="hero-stats">
        <div className="hero-stat primary">
          <Brain size={32} />
          <div className="hero-stat-content">
            <span className="hero-value">{overview.totalOrders}</span>
            <span className="hero-label">Orders Monitored</span>
          </div>
        </div>
        <div className="hero-stat success">
          <MessageSquare size={32} />
          <div className="hero-stat-content">
            <span className="hero-value">{overview.customerNotifications?.length || 0}</span>
            <span className="hero-label">Customer Messages</span>
          </div>
        </div>
        <div className="hero-stat warning">
          <Truck size={32} />
          <div className="hero-stat-content">
            <span className="hero-value">{overview.courierNotifications?.length || 0}</span>
            <span className="hero-label">Courier Nudges</span>
          </div>
        </div>
        <div className="hero-stat danger">
          <AlertTriangle size={32} />
          <div className="hero-stat-content">
            <span className="hero-value">{overview.opsSignals?.length || 0}</span>
            <span className="hero-label">Ops Escalations</span>
          </div>
        </div>
        {ticketImpact && (
          <div className="hero-stat accent">
            <TrendingDown size={32} />
            <div className="hero-stat-content">
              <span className="hero-value">{ticketImpact.ticketImpact?.reductionPercent}%</span>
              <span className="hero-label">Tickets Prevented</span>
            </div>
          </div>
        )}
      </div>
      
      {/* System Architecture */}
      <div className="architecture-section">
        <h2>How It Works</h2>
        <div className="architecture-flow">
          <div className="arch-node source">
            <Target size={24} />
            <span>Delay Risk Signal</span>
          </div>
          <ChevronRight className="arch-arrow" size={24} />
          <div className="arch-node brain">
            <Brain size={24} />
            <span>AI Orchestrator</span>
            <small>Decides WHO, WHAT, WHEN</small>
          </div>
          <ChevronRight className="arch-arrow" size={24} />
          <div className="arch-outputs">
            <div className="arch-node customer">
              <Users size={20} />
              <span>Customer</span>
            </div>
            <div className="arch-node courier">
              <Truck size={20} />
              <span>Courier</span>
            </div>
            <div className="arch-node ops">
              <Headphones size={20} />
              <span>Ops Team</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Key Differentiator */}
      <div className="differentiator-box">
        <h3>🎯 Why This Is Different</h3>
        <p>
          Other dispatch systems optimize routes. We optimize <strong>trust</strong>. 
          When delays happen (and they always do), our AI decides:
        </p>
        <ul>
          <li><strong>Who</strong> needs to know (customer? courier? ops?)</li>
          <li><strong>What</strong> to say (tone adapts to customer history)</li>
          <li><strong>When</strong> to stay silent (avoid notification fatigue)</li>
        </ul>
        <p className="highlight">
          Result: <strong>{ticketImpact?.ticketImpact?.ticketsAvoided || 3} fewer support tickets per 100 orders</strong>
        </p>
      </div>
      
      {/* Risk Distribution */}
      <div className="risk-dist-section">
        <h3>Current Risk Distribution</h3>
        <div className="risk-dist-bars">
          {Object.entries(overview.riskDistribution || {}).map(([level, count]) => (
            <div key={level} className={`risk-bar-item ${level}`}>
              <span className="risk-level">{level}</span>
              <div className="risk-bar-track">
                <div 
                  className="risk-bar-fill"
                  style={{ width: `${(count / overview.totalOrders) * 100}%` }}
                />
              </div>
              <span className="risk-count">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// CUSTOMER INTELLIGENCE TAB
// ============================================================================

function CustomerTab({ overview, runScenario, scenarioResult }) {
  const messages = overview?.customerNotifications || [];
  
  const messageExamples = [
    {
      type: 'early_set',
      title: 'Early Expectation Setting',
      description: 'Sent at order confirmation for moderate-risk orders',
      example: {
        title: "Your order is on its way! 🚀",
        body: "Your order from Al Shami Restaurant is being prepared. We're aiming to have it to you in about 25 minutes. We'll keep you posted!"
      },
      ticketPrevention: '15%'
    },
    {
      type: 'proactive',
      title: 'Proactive Delay Warning',
      description: 'Sent before customer notices delay',
      example: {
        title: "Quick update on your order",
        body: "Your order is taking a bit longer than usual — we're now looking at about 30-40 minutes. The kitchen is busy but your food is being prepared with care!"
      },
      ticketPrevention: '45%'
    },
    {
      type: 'choice',
      title: 'Choice Architecture',
      description: 'Give customer agency instead of just apologizing',
      example: {
        title: "We'd like to give you options",
        body: "Your order is delayed more than we'd like. Rather than just making you wait, here's what we can do:",
        choices: [
          { label: "I'll wait", reward: "+50 Snoonu points" },
          { label: "Prioritize my order", cost: "15 QAR" },
          { label: "Partial refund now", reward: "10% back" }
        ]
      },
      ticketPrevention: '65%'
    },
    {
      type: 'compensation',
      title: 'Auto-Compensation',
      description: 'For extreme delays, apologize with action',
      example: {
        title: "We're sorry — here's something to make up for it",
        body: "Your order is significantly delayed and that's on us. We've automatically added 10 QAR credit to your account. No action needed."
      },
      ticketPrevention: '80%'
    }
  ];
  
  return (
    <div className="customer-tab">
      <div className="tab-header">
        <h2>🎯 Customer Intelligence</h2>
        <p>Proactive messaging that prevents tickets and preserves trust</p>
      </div>
      
      {/* Message Flow Visual */}
      <div className="message-flow-section">
        <h3>AI Message Flow</h3>
        <div className="message-flow">
          {messageExamples.map((msg, idx) => (
            <div key={msg.type} className="flow-step">
              <div className="flow-threshold">
                <span>Risk {25 + idx * 15}%+</span>
              </div>
              <div className={`flow-card ${msg.type}`}>
                <div className="flow-card-header">
                  <span className="flow-type">{msg.title}</span>
                  <span className="flow-prevention">🎯 {msg.ticketPrevention} tickets prevented</span>
                </div>
                <div className="flow-example">
                  <strong>{msg.example.title}</strong>
                  <p>{msg.example.body}</p>
                  {msg.example.choices && (
                    <div className="flow-choices">
                      {msg.example.choices.map((c, i) => (
                        <button key={i} className="choice-btn">
                          {c.label}
                          <small>{c.reward || c.cost}</small>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {idx < messageExamples.length - 1 && <ArrowRight className="flow-arrow" size={20} />}
            </div>
          ))}
        </div>
      </div>
      
      {/* Tone Adaptation */}
      <div className="tone-section">
        <h3>🎨 Tone Adaptation by Customer History</h3>
        <div className="tone-grid">
          <div className="tone-card new">
            <div className="tone-header">
              <span className="tone-badge">New Customer</span>
              <small>1-3 orders</small>
            </div>
            <div className="tone-style">Style: <strong>Warm & Detailed</strong></div>
            <div className="tone-example">
              "Hi! Your order from Al Shami is being prepared with care..."
            </div>
          </div>
          <div className="tone-card loyal">
            <div className="tone-header">
              <span className="tone-badge">Loyal Customer</span>
              <small>20+ orders</small>
            </div>
            <div className="tone-style">Style: <strong>Familiar & Brief</strong></div>
            <div className="tone-example">
              "Al Shami is on it. ETA: ~25 min. We'll update you if anything changes."
            </div>
          </div>
          <div className="tone-card frustrated">
            <div className="tone-header">
              <span className="tone-badge">Recent Issue</span>
              <small>Had delay last week</small>
            </div>
            <div className="tone-style">Style: <strong>Empathetic & Sincere</strong></div>
            <div className="tone-example">
              "We know this isn't the first time, and we're sorry. We're actively working to get it to you faster."
            </div>
          </div>
          <div className="tone-card vip">
            <div className="tone-header">
              <span className="tone-badge">VIP Customer</span>
              <small>100+ orders</small>
            </div>
            <div className="tone-style">Style: <strong>Premium & Personal</strong></div>
            <div className="tone-example">
              "Your satisfaction is our priority. We've already processed a 25 QAR credit for this delay."
            </div>
          </div>
        </div>
      </div>
      
      {/* Current Messages */}
      <div className="current-messages">
        <h3>📬 Current Message Queue ({messages.length})</h3>
        <div className="message-list">
          {messages.slice(0, 5).map((msg, idx) => (
            <div key={idx} className={`message-item ${msg.type}`}>
              <div className="message-type-badge">{msg.type.replace('_', ' ')}</div>
              <div className="message-content">
                <strong>{msg.message?.title}</strong>
                <p>{msg.message?.body?.substring(0, 100)}...</p>
              </div>
              <div className="message-meta">
                <span className="channel">{msg.channel?.join(', ')}</span>
                <span className="prevention">🎯 {Math.round(msg.ticketPrevention * 100)}%</span>
              </div>
            </div>
          ))}
          {messages.length === 0 && (
            <div className="no-messages">
              <CheckCircle size={24} />
              <span>No proactive messages needed — all orders on track!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// COURIER INTELLIGENCE TAB
// ============================================================================

function CourierTab({ overview }) {
  const messages = overview?.courierNotifications || [];
  
  return (
    <div className="courier-tab">
      <div className="tab-header">
        <h2>🛵 Courier Intelligence</h2>
        <p>Real-time guidance that reduces confusion and improves compliance</p>
      </div>
      
      {/* When to Message */}
      <div className="silence-rules">
        <h3>🔇 When AI Stays Silent</h3>
        <p className="silence-intro">Notification fatigue kills compliance. The AI knows when NOT to message:</p>
        <div className="silence-grid">
          <div className="silence-rule">
            <VolumeX size={24} />
            <span>No messages within <strong>3 minutes</strong> of last message</span>
          </div>
          <div className="silence-rule">
            <VolumeX size={24} />
            <span>Max <strong>8 messages/hour</strong> per courier</span>
          </div>
          <div className="silence-rule">
            <VolumeX size={24} />
            <span>Only notify if risk changed by <strong>15+ points</strong></span>
          </div>
          <div className="silence-rule">
            <Volume2 size={24} className="exception" />
            <span><strong>Exception:</strong> Urgent messages always go through</span>
          </div>
        </div>
      </div>
      
      {/* Message Types */}
      <div className="courier-message-types">
        <h3>📱 Courier Message Types</h3>
        
        <div className="courier-msg-card nudge">
          <div className="msg-header">
            <span className="msg-type">⏱️ Gentle Nudge</span>
            <span className="msg-trigger">Risk 40-65%</span>
          </div>
          <div className="msg-variants">
            <div className="msg-variant">
              <span className="variant-label">Experienced Courier:</span>
              <div className="phone-mockup small">
                <div className="phone-notch" />
                <div className="phone-content">
                  <strong>⏱️ Time check</strong>
                  <p>Order 0012 is at risk. Check with restaurant on prep status.</p>
                </div>
              </div>
            </div>
            <div className="msg-variant">
              <span className="variant-label">New Courier:</span>
              <div className="phone-mockup small">
                <div className="phone-notch" />
                <div className="phone-content">
                  <strong>Heads up on this order</strong>
                  <p>Order 0012 to West Bay needs attention. This restaurant sometimes has longer prep times.</p>
                  <small className="tip">💡 Confirming pickup quickly helps you get better orders.</small>
                </div>
              </div>
            </div>
          </div>
          <div className="msg-impact">
            <Zap size={16} />
            <span>+8% compliance improvement</span>
          </div>
        </div>
        
        <div className="courier-msg-card urgent">
          <div className="msg-header">
            <span className="msg-type">🚨 Urgent Alert</span>
            <span className="msg-trigger">Risk 65%+</span>
          </div>
          <div className="phone-mockup">
            <div className="phone-notch" />
            <div className="phone-content urgent">
              <strong>🚨 Urgent: Customer waiting</strong>
              <p>Order 0012 is significantly delayed. Customer has been notified. Please prioritize or confirm if there's an issue.</p>
              <div className="phone-actions">
                <button className="phone-btn primary">On my way</button>
                <button className="phone-btn">I'm stuck</button>
                <button className="phone-btn danger">There's a problem</button>
              </div>
            </div>
          </div>
          <div className="msg-impact">
            <Zap size={16} />
            <span>+15% compliance improvement • Requires acknowledgment</span>
          </div>
        </div>
        
        <div className="courier-msg-card explain">
          <div className="msg-header">
            <span className="msg-type">🔄 Rebatch Explanation</span>
            <span className="msg-trigger">When route changes</span>
          </div>
          <div className="phone-mockup">
            <div className="phone-notch" />
            <div className="phone-content">
              <strong>Route updated</strong>
              <p>We've adjusted your batch to protect delivery times. Your new route is optimized.</p>
              <div className="explanation-box">
                <Eye size={14} />
                <span>One order was taking too long at the restaurant, so we've reassigned it to keep your deliveries on track.</span>
              </div>
              <small className="benefit">✓ This helps your on-time rating</small>
            </div>
          </div>
          <div className="msg-impact">
            <Zap size={16} />
            <span>+12% compliance • Reduces rejection rate by explaining WHY</span>
          </div>
        </div>
      </div>
      
      {/* Current Queue */}
      <div className="courier-queue">
        <h3>📤 Current Courier Notifications ({messages.length})</h3>
        <div className="courier-list">
          {messages.slice(0, 5).map((msg, idx) => (
            <div key={idx} className={`courier-item ${msg.type}`}>
              <div className="courier-item-header">
                <span className="courier-id">{msg.courierId}</span>
                <span className={`msg-type-badge ${msg.type}`}>{msg.type}</span>
              </div>
              <p>{msg.message?.body || msg.message?.title}</p>
              {msg.requiresAck && <span className="ack-badge">Requires ACK</span>}
            </div>
          ))}
          {messages.length === 0 && (
            <div className="no-messages">
              <CheckCircle size={24} />
              <span>All couriers on track — no interventions needed</span>
            </div>
          )}
        </div>
        {overview?.suppressedActions?.filter(s => s.type?.includes('courier')).length > 0 && (
          <div className="suppressed-info">
            <VolumeX size={16} />
            <span>
              {overview.suppressedActions.filter(s => s.type?.includes('courier')).length} messages suppressed to avoid fatigue
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// OPS SIGNALS TAB
// ============================================================================

function OpsTab({ overview }) {
  const signals = overview?.opsSignals || [];
  
  return (
    <div className="ops-tab">
      <div className="tab-header">
        <h2>📡 Ops Team Signals</h2>
        <p>AI-filtered escalations — only what needs human attention</p>
      </div>
      
      {/* Signal Funnel */}
      <div className="signal-funnel">
        <div className="funnel-step">
          <div className="funnel-number">{overview?.totalOrders || 50}</div>
          <div className="funnel-label">Total Orders</div>
        </div>
        <div className="funnel-arrow">→</div>
        <div className="funnel-step filtered">
          <div className="funnel-number">{signals.length}</div>
          <div className="funnel-label">Escalated to Ops</div>
        </div>
        <div className="funnel-arrow">→</div>
        <div className="funnel-step critical">
          <div className="funnel-number">{signals.filter(s => s.severity === 'critical').length}</div>
          <div className="funnel-label">Critical (Action Needed)</div>
        </div>
      </div>
      
      <p className="funnel-insight">
        <strong>{Math.round(((overview?.totalOrders - signals.length) / overview?.totalOrders) * 100) || 0}% of orders handled automatically</strong> — 
        Ops team only sees what needs human judgment
      </p>
      
      {/* Example Ops Signal */}
      <div className="ops-signal-example">
        <h3>Example Ops Dashboard Signal</h3>
        <div className="ops-card">
          <div className="ops-card-header critical">
            <AlertTriangle size={20} />
            <span>CRITICAL: Order DOH-0023 at 92% delay risk</span>
            <span className="timestamp">Just now</span>
          </div>
          <div className="ops-card-body">
            <div className="ops-detail-grid">
              <div className="ops-detail">
                <span className="label">Order</span>
                <span className="value">DOH-0023</span>
              </div>
              <div className="ops-detail">
                <span className="label">Customer</span>
                <span className="value">VIP (156 orders)</span>
              </div>
              <div className="ops-detail">
                <span className="label">Courier</span>
                <span className="value">COURIER-015 (Unresponsive)</span>
              </div>
              <div className="ops-detail">
                <span className="label">ETA P95</span>
                <span className="value danger">52 minutes</span>
              </div>
            </div>
            <div className="ops-factors">
              <strong>Top Risk Factors:</strong>
              <ul>
                <li>Courier hasn't moved in 8 minutes</li>
                <li>Restaurant marked "ready" 12 min ago</li>
                <li>Customer is VIP — high churn risk</li>
              </ul>
            </div>
            <div className="ops-actions">
              <strong>AI Suggested Actions:</strong>
              <div className="action-btns">
                <button className="ops-action-btn primary">Reassign Courier</button>
                <button className="ops-action-btn">Call Courier</button>
                <button className="ops-action-btn">Contact Customer</button>
              </div>
            </div>
            <div className="ops-auto-actions">
              <CheckCircle size={16} />
              <span>AI has already: Sent customer proactive warning, Offered compensation options</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Current Signals */}
      <div className="current-signals">
        <h3>Current Escalations ({signals.length})</h3>
        <div className="signals-list">
          {signals.map((signal, idx) => (
            <div key={idx} className={`signal-item ${signal.severity}`}>
              <div className="signal-severity">{signal.severity?.toUpperCase()}</div>
              <div className="signal-summary">{signal.summary}</div>
              <div className="signal-actions">
                {signal.suggestedActions?.slice(0, 2).map((action, i) => (
                  <span key={i} className="suggested-action">{action}</span>
                ))}
              </div>
            </div>
          ))}
          {signals.length === 0 && (
            <div className="no-signals">
              <Shield size={24} />
              <span>All clear — no escalations needed</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// TICKET SUPPRESSION TAB
// ============================================================================

function TicketsTab({ ticketImpact }) {
  if (!ticketImpact) return <div className="empty-state">No data available</div>;
  
  const impact = ticketImpact.ticketImpact;
  const savings = ticketImpact.costSavings;
  
  return (
    <div className="tickets-tab">
      <div className="tab-header">
        <h2>📉 Support Ticket Suppression</h2>
        <p>Explicit modeling of how AI intervention prevents support load</p>
      </div>
      
      {/* Hero Metric */}
      <div className="ticket-hero">
        <div className="ticket-hero-main">
          <TrendingDown size={48} />
          <div className="ticket-hero-value">
            <span className="big-number">{impact?.reductionPercent || 0}%</span>
            <span className="label">Ticket Reduction</span>
          </div>
        </div>
        <div className="ticket-hero-detail">
          <div className="detail-row">
            <span>Baseline (no AI):</span>
            <span className="value danger">{impact?.baselineTickets || 0} tickets per 100 orders</span>
          </div>
          <div className="detail-row">
            <span>With AI Orchestrator:</span>
            <span className="value success">{impact?.withIntervention || 0} tickets per 100 orders</span>
          </div>
          <div className="detail-row highlight">
            <span>Tickets Avoided:</span>
            <span className="value">{impact?.ticketsAvoided || 0} per 100 orders</span>
          </div>
        </div>
      </div>
      
      {/* Ticket Triggers */}
      <div className="ticket-triggers">
        <h3>What Creates Support Tickets?</h3>
        <table className="triggers-table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Base Ticket Rate</th>
              <th>AI Intervention</th>
              <th>New Rate</th>
              <th>Suppression</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>ETA exceeded by 10+ min</td>
              <td>25%</td>
              <td>Proactive warning</td>
              <td>8%</td>
              <td className="success">-68%</td>
            </tr>
            <tr>
              <td>ETA exceeded by 20+ min</td>
              <td>55%</td>
              <td>Choice architecture</td>
              <td>18%</td>
              <td className="success">-67%</td>
            </tr>
            <tr>
              <td>ETA exceeded by 30+ min</td>
              <td>80%</td>
              <td>Auto-compensation</td>
              <td>20%</td>
              <td className="success">-75%</td>
            </tr>
            <tr>
              <td>No update for 15+ min</td>
              <td>35%</td>
              <td>Early expectation + updates</td>
              <td>10%</td>
              <td className="success">-71%</td>
            </tr>
            <tr>
              <td>Order rebatched (no explanation)</td>
              <td>30%</td>
              <td>Batching explanation</td>
              <td>5%</td>
              <td className="success">-83%</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      {/* Breakdown */}
      <div className="ticket-breakdown">
        <h3>Ticket Prevention Breakdown</h3>
        <div className="breakdown-cards">
          <div className="breakdown-card">
            <div className="breakdown-icon delay">🕐</div>
            <div className="breakdown-value">{impact?.breakdown?.delayTicketsAvoided || 0}</div>
            <div className="breakdown-label">Delay-Related</div>
            <div className="breakdown-desc">Prevented by proactive messaging</div>
          </div>
          <div className="breakdown-card">
            <div className="breakdown-icon confusion">🤷</div>
            <div className="breakdown-value">{impact?.breakdown?.confusionTicketsAvoided || 0}</div>
            <div className="breakdown-label">Confusion-Related</div>
            <div className="breakdown-desc">Prevented by batching explanations</div>
          </div>
          <div className="breakdown-card">
            <div className="breakdown-icon communication">💬</div>
            <div className="breakdown-value">{impact?.breakdown?.communicationTicketsAvoided || 0}</div>
            <div className="breakdown-label">Communication-Related</div>
            <div className="breakdown-desc">Prevented by early expectation setting</div>
          </div>
        </div>
      </div>
      
      {/* Cost Savings */}
      <div className="cost-savings">
        <h3>💰 Cost Impact</h3>
        <div className="savings-grid">
          <div className="savings-item">
            <span className="savings-label">Avg. Ticket Cost</span>
            <span className="savings-value">{savings?.ticketCostQAR || 15} QAR</span>
          </div>
          <div className="savings-item highlight">
            <span className="savings-label">Monthly Savings</span>
            <span className="savings-value">{savings?.monthlySavingsQAR?.toLocaleString() || 0} QAR</span>
          </div>
          <div className="savings-item highlight">
            <span className="savings-label">Yearly Savings</span>
            <span className="savings-value">{savings?.yearlySavingsQAR?.toLocaleString() || 0} QAR</span>
          </div>
        </div>
        <p className="savings-note">
          * Based on {ticketImpact?.ordersAnalyzed || 50} orders scaled to operational volume. 
          At 10,000 orders/day: ~<strong>{Math.round((impact?.ticketsAvoided || 3) * 100)} tickets avoided daily</strong>.
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// PRODUCT ARTIFACTS TAB
// ============================================================================

function ArtifactsTab() {
  return (
    <div className="artifacts-tab">
      <div className="tab-header">
        <h2>📱 Product Artifacts</h2>
        <p>Realistic screens showing how this works in production</p>
      </div>
      
      {/* Courier App Screen */}
      <div className="artifact-section">
        <h3>1. Courier App Screen</h3>
        <p className="artifact-desc">When AI detects rising delay risk, courier sees contextual guidance:</p>
        
        <div className="phone-mockup large courier-screen">
          <div className="phone-frame">
            <div className="phone-notch" />
            <div className="phone-status-bar">
              <span>19:34</span>
              <span>📶 🔋</span>
            </div>
            <div className="phone-screen-content">
              <div className="courier-app-header">
                <span className="app-title">Snoonu Driver</span>
                <span className="earning-badge">🔥 156 QAR today</span>
              </div>
              
              <div className="current-batch">
                <div className="batch-header">
                  <span>Current Batch</span>
                  <span className="batch-count">2 orders</span>
                </div>
                
                <div className="order-card at-risk">
                  <div className="order-status">
                    <span className="status-dot warning" />
                    <span>At Restaurant</span>
                  </div>
                  <div className="order-info">
                    <strong>Al Shami Restaurant → West Bay</strong>
                    <span className="order-time">Customer waiting 18 min</span>
                  </div>
                  <div className="ai-nudge">
                    <div className="nudge-icon">⏱️</div>
                    <div className="nudge-content">
                      <strong>Time check</strong>
                      <p>Check with restaurant on prep status.</p>
                    </div>
                  </div>
                </div>
                
                <div className="order-card normal">
                  <div className="order-status">
                    <span className="status-dot success" />
                    <span>Ready</span>
                  </div>
                  <div className="order-info">
                    <strong>Pasta Corner → The Pearl</strong>
                    <span className="order-time">On track</span>
                  </div>
                </div>
              </div>
              
              <div className="route-update-card">
                <div className="route-header">
                  <span className="route-icon">🔄</span>
                  <strong>Route Updated</strong>
                </div>
                <p>Drop-off order changed based on real-time conditions. This saves ~5 min total.</p>
                <div className="route-actions">
                  <button className="route-btn primary">View New Route</button>
                  <button className="route-btn">Why?</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Customer Message Flow */}
      <div className="artifact-section">
        <h3>2. Customer Message Flow</h3>
        <p className="artifact-desc">Progressive messaging based on delay severity:</p>
        
        <div className="message-timeline">
          <div className="timeline-item">
            <div className="timeline-time">19:00</div>
            <div className="timeline-content normal">
              <div className="msg-badge">Order Confirmed</div>
              <strong>Your order is on its way! 🚀</strong>
              <p>ETA: ~25 minutes. We'll keep you posted!</p>
            </div>
          </div>
          
          <div className="timeline-item">
            <div className="timeline-time">19:18</div>
            <div className="timeline-content warning">
              <div className="msg-badge">Proactive Update</div>
              <strong>Quick update on your order</strong>
              <p>Taking a bit longer than usual — now looking at 30-35 minutes. Kitchen is busy!</p>
            </div>
          </div>
          
          <div className="timeline-item">
            <div className="timeline-time">19:28</div>
            <div className="timeline-content choice">
              <div className="msg-badge">Choice Offered</div>
              <strong>We'd like to give you options</strong>
              <p>Rather than just making you wait:</p>
              <div className="choice-options">
                <button>I'll wait (+50 pts)</button>
                <button>Prioritize (15 QAR)</button>
                <button>10% back now</button>
              </div>
            </div>
          </div>
          
          <div className="timeline-item customer-response">
            <div className="timeline-time">19:29</div>
            <div className="timeline-content customer">
              <strong>Customer chose: "I'll wait"</strong>
              <p>+50 Snoonu points credited ✓</p>
            </div>
          </div>
          
          <div className="timeline-item">
            <div className="timeline-time">19:38</div>
            <div className="timeline-content success">
              <div className="msg-badge">Delivered</div>
              <strong>Enjoy your meal! 🎉</strong>
              <p>Thanks for your patience. Your points have been added.</p>
            </div>
          </div>
        </div>
        
        <div className="flow-result">
          <CheckCircle size={20} />
          <span><strong>Result:</strong> 38-minute delivery (8 min late) — but NO support ticket because customer felt informed and valued.</span>
        </div>
      </div>
      
      {/* Ops Dashboard Signal */}
      <div className="artifact-section">
        <h3>3. Ops Dashboard Signal</h3>
        <p className="artifact-desc">What ops team sees — filtered by AI, only critical items:</p>
        
        <div className="ops-dashboard-mockup">
          <div className="ops-dash-header">
            <span className="ops-dash-title">Operations Command Center</span>
            <span className="ops-dash-time">Live • 127 active orders</span>
          </div>
          
          <div className="ops-dash-stats">
            <div className="ops-stat green">
              <span className="stat-value">94%</span>
              <span className="stat-label">On Track</span>
            </div>
            <div className="ops-stat yellow">
              <span className="stat-value">5</span>
              <span className="stat-label">AI Managing</span>
            </div>
            <div className="ops-stat red">
              <span className="stat-value">2</span>
              <span className="stat-label">Need Attention</span>
            </div>
          </div>
          
          <div className="ops-dash-alerts">
            <div className="ops-alert critical">
              <div className="alert-header">
                <AlertTriangle size={16} />
                <span>CRITICAL • DOH-0023</span>
                <span className="alert-time">2 min ago</span>
              </div>
              <div className="alert-body">
                <p><strong>VIP customer</strong> • Courier unresponsive • ETA P95: 52 min</p>
                <div className="alert-actions">
                  <button className="alert-btn">Reassign</button>
                  <button className="alert-btn">Call Courier</button>
                </div>
              </div>
              <div className="alert-ai-status">
                <CheckCircle size={14} />
                AI already sent: proactive warning, compensation offer
              </div>
            </div>
            
            <div className="ops-alert high">
              <div className="alert-header">
                <AlertTriangle size={16} />
                <span>HIGH • DOH-0047</span>
                <span className="alert-time">5 min ago</span>
              </div>
              <div className="alert-body">
                <p>Restaurant delay • Multiple orders affected</p>
                <div className="alert-actions">
                  <button className="alert-btn">Contact Restaurant</button>
                  <button className="alert-btn">Batch Reassign</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
