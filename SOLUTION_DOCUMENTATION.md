# Snoonu AI Operations Platform
## Hackathon Solution Documentation

---

## 🎯 The Problem We're Solving

### The Hidden Cost of "Average ETA" Optimization

Traditional delivery dispatch systems optimize for **average delivery time**. This sounds good but hides a critical flaw:

```
Standard System Stats:
- Average delivery time: 22 minutes ✓
- BUT: 15% of orders delivered in 45+ minutes ✗
- Result: Angry customers, support tickets, refunds
```

**The Math Problem:**
- A system with avg 18min might have 15% at 45min+
- Those 15% generate 80% of support tickets
- Each ticket costs ~$5-15 in support time + potential refund
- Customer lifetime value destroyed

### Real-World Impact

| Metric | Standard Dispatch | Impact |
|--------|------------------|--------|
| Extreme Delays (>30min) | 12-18% of orders | Support ticket storms |
| Support Tickets | 8-12 per 100 orders | $40-180 cost |
| Customer Churn | 23% after bad experience | LTV destruction |
| Courier Confusion | No context on priority | Inefficient decisions |

---

## 💡 Our Solution: Delay-Risk-Aware AI Orchestration

We built a **three-layer AI system** that doesn't just dispatch—it predicts, prevents, and communicates.

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                     SNOONU AI OPERATIONS PLATFORM                    │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│   Layer 1: DELAY RISK ENGINE                                         │
│   ├── Real-time risk scoring (0-100) for every order                │
│   ├── Factors: Merchant variance, courier load, traffic, distance   │
│   └── P(late > SLA) calculation, not just ETA                       │
│                                                                       │
│   Layer 2: SMART BATCHING & DISPATCH                                 │
│   ├── Risk-aware order batching (won't batch if risk > 65%)         │
│   ├── Courier scoring based on risk minimization                     │
│   └── Dynamic debatching when conditions change                      │
│                                                                       │
│   Layer 3: AI OPERATIONS ORCHESTRATOR                                │
│   ├── Proactive customer messaging (tone-adapted)                   │
│   ├── Courier nudges and explanations                               │
│   └── Ops team escalation triggers                                   │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔧 Technical Implementation

### 1. Delay Risk Engine (`delayRiskEngine.js`)

Every order gets a continuously updated **risk score** based on weighted factors:

```javascript
const RISK_WEIGHTS = {
  merchantPrepVariance: 0.25,  // High variance restaurants are risky
  courierLoadFactor: 0.20,     // More orders = more risk per order
  distanceOverlap: 0.15,       // Poor route overlap increases risk
  timeSinceCreation: 0.25,     // Orders aging in queue = compounding risk
  vehicleTypeMismatch: 0.10,   // Wrong vehicle for conditions
  trafficTimeWindow: 0.05      // Rush hour multiplier
};
```

**Key Function: `calculateOrderDelayRisk()`**
- Inputs: Order data, assigned courier, batch context
- Outputs: Risk score (0-100), individual factors, P(late), ETA distribution
- Updates: Every 30 seconds or on any state change

**Risk Thresholds:**
```javascript
const SLA = {
  target: 30,      // Promise to customer
  warning: 25,     // Internal alert threshold  
  critical: 35,    // Escalation threshold
  extreme: 45      // Compensation threshold
};
```

### 2. Smart Batching Logic

**Standard System:** Batch orders going same direction to save distance.

**Our System:** Only batch if combined risk stays acceptable.

```javascript
function shouldBatchOrders(order1, order2, courier) {
  const individualRisk1 = calculateOrderDelayRisk(order1, courier);
  const individualRisk2 = calculateOrderDelayRisk(order2, courier);
  const combinedRisk = calculateBatchRisk(order1, order2, courier);
  
  // Key insight: Batching often INCREASES risk for one order
  if (combinedRisk.maxOrderRisk > 65) {
    return { 
      shouldBatch: false, 
      reason: 'Combined risk too high for order ' + combinedRisk.highestRiskOrder 
    };
  }
  
  return { shouldBatch: true, riskDelta: combinedRisk.delta };
}
```

### 3. AI Operations Orchestrator (`opsOrchestrator.js`)

The orchestrator decides **what to say, to whom, and when**.

**Customer Messaging (Tone-Adapted):**
```javascript
const toneProfiles = {
  new: { style: 'warm', detail: 'high', apology: 'standard' },
  loyal: { style: 'familiar', detail: 'low', apology: 'personal' },
  vip: { style: 'premium', detail: 'medium', apology: 'elevated' },
  frustrated: { style: 'empathetic', detail: 'high', apology: 'sincere' },
  understanding: { style: 'efficient', detail: 'low', apology: 'brief' }
};
```

**Action Thresholds:**
```javascript
const actionThresholds = {
  courierNudge: 40,           // Start gentle nudges
  courierUrgent: 65,          // Urgent action needed
  customerEarlySet: 25,       // Set expectations early
  customerProactive: 50,      // Proactive delay warning
  customerChoice: 60,         // Offer choices
  customerCompensation: 75,   // Auto-compensation territory
  opsEscalation: 80           // Ops team needs to see this
};
```

**Example Generated Messages:**

*For Loyal Customer (risk at 55%):*
> "Your Shawarma Corner order is taking a bit longer than usual — we're now looking at about 28-32 minutes. The kitchen is busy but your food is being prepared with care!"

*For Frustrated Customer (risk at 70%):*
> "We know this isn't the first time, and we're sorry. Your order will take about 30-35 minutes. We're actively working to get it to you faster."

### 4. Courier Communication

Couriers get **context, not just commands**:

```javascript
// For experienced courier
{
  title: "⏱️ Time check",
  body: "Order 0047 is at risk. Check with restaurant on prep status.",
  showTimer: true
}

// For new courier
{
  title: "Heads up on this order",
  body: "Order 0047 to Al Sadd needs attention. This restaurant sometimes has longer prep times.",
  tip: "Confirming pickup quickly helps you get better orders.",
  showTimer: true
}
```

---

## 📊 Live Simulation Demo

### What It Shows

The Live Simulation demonstrates the system in action with real Doha data:

1. **18 orders** across Doha (Al Sadd, West Bay, The Pearl, Msheireb, etc.)
2. **8 couriers** with different vehicle types and capacities
3. **Real-time risk scoring** visible on the map
4. **Incident injection** to show AI response

### Demo Flow

```
1. START SIMULATION
   └── Couriers begin moving to pickups
   └── Risk scores appear (mostly green: 15-25%)

2. INJECT INCIDENT (Traffic/Weather/Restaurant Delay)
   └── Risk scores spike for affected orders
   └── AI Genie logs decisions:
       "⚠️ Detected: Traffic slowdown on C-Ring Road"
       "🔴 Order 0003 risk now 72% — NOT batching with other orders"
       "🤖 Reassigned order from Ahmed to Khalid to protect ETA"

3. OBSERVE AI DECISIONS
   └── Couriers rerouted in real-time
   └── Risk bars update live
   └── No batching for high-risk orders

4. FINISH & COMPARE
   └── Side-by-side: Standard vs Snoonu AI Solution
```

### Results Comparison

| Metric | Standard Solution | Snoonu AI Solution | Improvement |
|--------|------------------|-------------------|-------------|
| Avg Delivery Time | 28 min | 21 min | **25% faster** |
| Extreme Delays (>30min) | 4 orders | 1 order | **75% reduction** |
| Support Tickets | 6 | 1 | **83% reduction** |
| Courier Utilization | 65% | 78% | **+13%** |

---

## 🤖 AI Genie Interface

The AI Genie provides **real-time visibility** into system decisions:

### What It Shows (When Clicked)

```
⚠️ Detected: Restaurant prep delay in Msheireb area
   Sim time: 2:45

🔴 Order 0022 risk now 68% — NOT batching with other orders
   Sim time: 2:47

🤖 Reassigned order from Omar to Mohammed to protect ETA
   Sim time: 2:48

📦 3 active orders | ✅ 5 delivered | ⚠️ 2 high risk
```

### Key UX Decisions

1. **No toast spam** — Messages only appear when you click the Genie
2. **Gemini-style animation** — Rotating orb pulses when updates exist
3. **Risk bars in sidebar** — Real-time % for each active order
4. **Color coding** — Green (<40%), Yellow (40-70%), Red (>70%)

---

## 🔄 How It's Different from Standard Dispatch

### Standard Dispatch Logic

```
1. Order comes in
2. Find nearest available courier
3. Batch with other orders going same direction
4. Send courier
5. Hope for the best
6. React to complaints after delivery
```

### Snoonu AI Logic

```
1. Order comes in
2. Calculate initial risk score
3. Find courier that MINIMIZES RISK (not just distance)
4. Check if batching would increase risk beyond threshold
   └── If yes: Keep separate, explain to courier
   └── If no: Batch and monitor
5. Continuously update risk scores
6. If risk spikes:
   └── Notify customer proactively (tone-adapted)
   └── Nudge courier with context
   └── Consider reassignment if better option exists
   └── Escalate to ops if critical
7. Prevent complaint before it happens
```

---

## 📁 Key Files Reference

| File | Purpose |
|------|---------|
| `backend/services/delayRiskEngine.js` | Risk calculation engine |
| `backend/services/opsOrchestrator.js` | AI messaging & decision orchestration |
| `backend/services/dispatchEngine.js` | Optimized dispatch algorithms |
| `backend/services/monteCarloSimulation.js` | Risk simulation engine |
| `backend/routes/dispatch.js` | API endpoints for dispatch system |
| `src/pages/LiveSimulation.jsx` | Live demo component |
| `src/pages/OpsOrchestratorDashboard.jsx` | Ops team dashboard |

---

## 🎯 Business Impact Summary

### For Customers
- **Proactive communication** before problems escalate
- **Accurate expectations** instead of broken promises
- **Personalized tone** based on relationship history

### For Couriers
- **Context, not commands** — understand WHY an order is priority
- **Fairer workload** — risk-aware batching protects individuals
- **Clear explanations** when routes change

### For Operations
- **83% fewer support tickets** in simulation
- **Real-time visibility** into system decisions
- **Automatic escalation** when human intervention needed

### For Business
- **Customer retention** — proactive communication prevents churn
- **Cost reduction** — fewer tickets = less support cost
- **Competitive advantage** — AI-powered operations

---

## 🚀 Demo Commands

```bash
# Start backend
cd snoonu-app/backend
node server.js

# Start frontend (separate terminal)
cd snoonu-app
npm run dev

# Access Live Simulation
http://localhost:5173/live-simulation
```

---

## 📝 Presentation Talking Points

1. **The Problem**: Average ETA optimization hides extreme delays
2. **Our Insight**: Optimize for P(late > SLA), not average
3. **The Solution**: Three-layer AI (Risk → Dispatch → Communicate)
4. **Live Demo**: Show real-time risk scoring and AI decisions
5. **Results**: 83% fewer tickets, 25% faster delivery
6. **Future**: This same engine powers proactive customer communication across all Snoonu operations

---

*Built for Snoonu Hackathon 2026*
