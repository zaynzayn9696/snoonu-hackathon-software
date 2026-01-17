/**
 * AI OPERATIONS ORCHESTRATOR
 * 
 * Central decision layer that interprets delay-risk signals and orchestrates
 * responses across customers, couriers, and ops teams.
 * 
 * This does NOT replace dispatch logic — it explains and mitigates its impact.
 */

import { calculateOrderDelayRisk, generateProactiveSupportTriggers } from './delayRiskEngine.js';

// ============================================================================
// CONFIGURATION
// ============================================================================

const ORCHESTRATOR_CONFIG = {
  // When to stay silent (avoid notification fatigue)
  silenceThresholds: {
    minTimeBetweenCourierMessages: 3,     // minutes
    minTimeBetweenCustomerMessages: 5,    // minutes
    maxMessagesPerHourCourier: 8,
    maxMessagesPerHourCustomer: 4,
    riskChangeMinDelta: 15                // only notify if risk changed by 15+ points
  },
  
  // Risk thresholds for different actions
  actionThresholds: {
    courierNudge: 40,           // Start gentle nudges
    courierUrgent: 65,          // Urgent action needed
    customerEarlySet: 25,       // Set expectations early
    customerProactive: 50,      // Proactive delay warning
    customerChoice: 60,         // Offer choices
    customerCompensation: 75,   // Auto-compensation territory
    opsEscalation: 80           // Ops team needs to see this
  },
  
  // Tone profiles based on customer history
  toneProfiles: {
    new: { style: 'warm', detail: 'high', apology: 'standard' },
    loyal: { style: 'familiar', detail: 'low', apology: 'personal' },
    vip: { style: 'premium', detail: 'medium', apology: 'elevated' },
    frustrated: { style: 'empathetic', detail: 'high', apology: 'sincere' },
    understanding: { style: 'efficient', detail: 'low', apology: 'brief' }
  }
};

// ============================================================================
// CUSTOMER HISTORY & TONE ADAPTATION
// ============================================================================

const CUSTOMER_PROFILES = {
  // Simulated customer profiles for demo
  'CUST-001': { type: 'loyal', orderCount: 47, lastIssue: null, nps: 9 },
  'CUST-002': { type: 'new', orderCount: 2, lastIssue: null, nps: null },
  'CUST-003': { type: 'frustrated', orderCount: 15, lastIssue: '2026-01-10', nps: 4 },
  'CUST-004': { type: 'vip', orderCount: 156, lastIssue: null, nps: 10 },
  'CUST-005': { type: 'understanding', orderCount: 28, lastIssue: '2026-01-05', nps: 8 }
};

function getCustomerProfile(customerId) {
  return CUSTOMER_PROFILES[customerId] || { type: 'new', orderCount: 1, lastIssue: null, nps: null };
}

function getToneProfile(customerId) {
  const profile = getCustomerProfile(customerId);
  return ORCHESTRATOR_CONFIG.toneProfiles[profile.type] || ORCHESTRATOR_CONFIG.toneProfiles.new;
}

// ============================================================================
// COURIER PROFILES & STATE
// ============================================================================

const COURIER_STATE = new Map(); // Track courier communication state

function getCourierState(courierId) {
  if (!COURIER_STATE.has(courierId)) {
    COURIER_STATE.set(courierId, {
      lastMessageTime: null,
      messagesThisHour: 0,
      currentOrders: [],
      complianceScore: 85,
      preferredLanguage: 'en',
      experienceLevel: 'experienced' // new, experienced, veteran
    });
  }
  return COURIER_STATE.get(courierId);
}

function shouldMessageCourier(courierId, urgency = 'normal') {
  const state = getCourierState(courierId);
  const now = new Date();
  
  // Always allow urgent messages
  if (urgency === 'urgent') return { allowed: true, reason: 'urgent_override' };
  
  // Check message frequency
  if (state.lastMessageTime) {
    const minutesSinceLast = (now - state.lastMessageTime) / 60000;
    if (minutesSinceLast < ORCHESTRATOR_CONFIG.silenceThresholds.minTimeBetweenCourierMessages) {
      return { allowed: false, reason: 'too_frequent' };
    }
  }
  
  // Check hourly limit
  if (state.messagesThisHour >= ORCHESTRATOR_CONFIG.silenceThresholds.maxMessagesPerHourCourier) {
    return { allowed: false, reason: 'hourly_limit' };
  }
  
  return { allowed: true, reason: 'ok' };
}

// ============================================================================
// DECISION ENGINE - WHO TO NOTIFY, WHAT TO SAY, WHEN
// ============================================================================

/**
 * Main orchestration function - interprets risk and decides actions
 */
function orchestrateResponse(order, courier, riskAssessment, context = {}) {
  const decisions = {
    timestamp: new Date().toISOString(),
    orderId: order.order_id,
    riskScore: riskAssessment.score,
    riskLevel: riskAssessment.riskLevel,
    
    // Who gets notified
    notifyCustomer: null,
    notifyCourier: null,
    notifyOps: null,
    
    // Explanations
    reasoning: [],
    
    // Suppressed actions (for transparency)
    suppressed: []
  };
  
  const thresholds = ORCHESTRATOR_CONFIG.actionThresholds;
  
  // ---- CUSTOMER DECISIONS ----
  if (riskAssessment.score >= thresholds.customerCompensation) {
    decisions.notifyCustomer = generateCustomerMessage(order, riskAssessment, 'compensation');
    decisions.reasoning.push('Risk exceeds compensation threshold - offering proactive remedy');
  } else if (riskAssessment.score >= thresholds.customerChoice) {
    decisions.notifyCustomer = generateCustomerMessage(order, riskAssessment, 'choice');
    decisions.reasoning.push('Risk elevated - giving customer agency with choices');
  } else if (riskAssessment.score >= thresholds.customerProactive) {
    decisions.notifyCustomer = generateCustomerMessage(order, riskAssessment, 'proactive');
    decisions.reasoning.push('Risk above proactive threshold - setting expectations');
  } else if (riskAssessment.score >= thresholds.customerEarlySet && context.isNewOrder) {
    decisions.notifyCustomer = generateCustomerMessage(order, riskAssessment, 'early_set');
    decisions.reasoning.push('New order with moderate risk - early expectation setting');
  }
  
  // ---- COURIER DECISIONS ----
  if (courier) {
    const courierCheck = shouldMessageCourier(courier.courier_id, 
      riskAssessment.score >= thresholds.courierUrgent ? 'urgent' : 'normal');
    
    if (riskAssessment.score >= thresholds.courierUrgent) {
      if (courierCheck.allowed) {
        decisions.notifyCourier = generateCourierMessage(order, courier, riskAssessment, 'urgent');
        decisions.reasoning.push('Urgent courier intervention needed');
      } else {
        decisions.suppressed.push({ type: 'courier_urgent', reason: courierCheck.reason });
      }
    } else if (riskAssessment.score >= thresholds.courierNudge) {
      if (courierCheck.allowed) {
        decisions.notifyCourier = generateCourierMessage(order, courier, riskAssessment, 'nudge');
        decisions.reasoning.push('Gentle courier nudge to prevent escalation');
      } else {
        decisions.suppressed.push({ type: 'courier_nudge', reason: courierCheck.reason });
      }
    }
  }
  
  // ---- OPS DECISIONS ----
  if (riskAssessment.score >= thresholds.opsEscalation) {
    decisions.notifyOps = generateOpsSignal(order, courier, riskAssessment);
    decisions.reasoning.push('Risk critical - ops team visibility required');
  }
  
  // ---- BATCHING EXPLANATION ----
  if (context.batchingEvent) {
    decisions.batchingExplanation = explainBatchingDecision(context.batchingEvent, riskAssessment);
  }
  
  return decisions;
}

// ============================================================================
// CUSTOMER MESSAGE GENERATION
// ============================================================================

function generateCustomerMessage(order, riskAssessment, messageType) {
  const customerId = order.customer_id || 'CUST-001';
  const tone = getToneProfile(customerId);
  const profile = getCustomerProfile(customerId);
  const eta = riskAssessment.eta;
  
  const messages = {
    early_set: generateEarlySetMessage(order, eta, tone),
    proactive: generateProactiveMessage(order, eta, tone, profile),
    choice: generateChoiceMessage(order, eta, tone, profile),
    compensation: generateCompensationMessage(order, eta, tone, profile)
  };
  
  return {
    type: messageType,
    customerId,
    channel: determineChannel(messageType, profile),
    tone: tone.style,
    message: messages[messageType],
    timing: determineTiming(messageType, riskAssessment),
    ticketPrevention: estimateTicketPrevention(messageType)
  };
}

function generateEarlySetMessage(order, eta, tone) {
  const templates = {
    warm: {
      title: "Your order is on its way! 🚀",
      body: `Hi! Your order from ${order.pickup_restaurant} is being prepared. We're aiming to have it to you in about ${eta.expected} minutes. We'll keep you posted!`,
      cta: null
    },
    familiar: {
      title: "Order confirmed ✓",
      body: `${order.pickup_restaurant} is on it. ETA: ~${eta.expected} min. We'll update you if anything changes.`,
      cta: null
    },
    premium: {
      title: "Your order is our priority",
      body: `Your order from ${order.pickup_restaurant} has been confirmed. Expected delivery: ${eta.expected} minutes. Your dedicated tracking is live.`,
      cta: "Track in real-time"
    }
  };
  
  return templates[tone.style] || templates.warm;
}

function generateProactiveMessage(order, eta, tone, profile) {
  const isRepeatIssue = profile.lastIssue && 
    (new Date() - new Date(profile.lastIssue)) < 30 * 24 * 60 * 60 * 1000;
  
  const templates = {
    warm: {
      title: "Quick update on your order",
      body: `Your ${order.pickup_restaurant} order is taking a bit longer than usual — we're now looking at about ${eta.expected}-${eta.pessimistic} minutes. The kitchen is busy but your food is being prepared with care!`,
      cta: "See live tracking"
    },
    empathetic: {
      title: "We owe you an update",
      body: isRepeatIssue 
        ? `We know this isn't the first time, and we're sorry. Your order will take about ${eta.expected}-${eta.pessimistic} minutes. We're actively working to get it to you faster.`
        : `We want to be upfront — your order is running behind schedule. New ETA: ${eta.expected}-${eta.pessimistic} minutes. We're on it.`,
      cta: "Contact support"
    },
    efficient: {
      title: "ETA Update",
      body: `New ETA: ${eta.expected}-${eta.pessimistic} min. Delay cause: high demand. Tracking active.`,
      cta: null
    }
  };
  
  return templates[tone.style] || templates.warm;
}

function generateChoiceMessage(order, eta, tone, profile) {
  const choices = [
    { id: 'wait', label: 'I\'ll wait', reward: '+50 Snoonu points' },
    { id: 'priority', label: 'Prioritize my order', cost: '15 QAR' },
    { id: 'partial', label: 'Partial refund now', reward: '10% back' }
  ];
  
  // VIPs get better options
  if (profile.type === 'vip') {
    choices[0].reward = '+100 Snoonu points';
    choices[1].cost = 'Free for VIP';
    choices[2].reward = '15% back';
  }
  
  const templates = {
    warm: {
      title: "We'd like to give you options",
      body: `Your order is delayed more than we'd like. Rather than just making you wait, here's what we can do:`,
      choices,
      cta: "Choose what works for you"
    },
    empathetic: {
      title: "We messed up — let's make it right",
      body: `This isn't the experience you deserve. Please choose how you'd like us to handle this:`,
      choices,
      cta: "Pick your preference"
    },
    premium: {
      title: "Your satisfaction matters most",
      body: `We've noticed a delay on your order. As a valued customer, please select your preferred resolution:`,
      choices,
      cta: "Select option"
    }
  };
  
  return templates[tone.style] || templates.warm;
}

function generateCompensationMessage(order, eta, tone, profile) {
  let compensation = { type: 'credit', amount: 10, currency: 'QAR' };
  
  // Adjust compensation by profile
  if (profile.type === 'vip') {
    compensation = { type: 'credit', amount: 25, currency: 'QAR' };
  } else if (profile.type === 'frustrated') {
    compensation = { type: 'refund', amount: 15, currency: 'QAR', plus: 'free delivery next order' };
  }
  
  const templates = {
    warm: {
      title: "We're sorry — here's something to make up for it",
      body: `Your order is significantly delayed and that's on us. We've automatically added ${compensation.amount} ${compensation.currency} credit to your account. No action needed.`,
      compensation,
      cta: "View your credit"
    },
    empathetic: {
      title: "We know sorry isn't enough",
      body: `This delay is unacceptable and we take full responsibility. We've credited your account with ${compensation.amount} ${compensation.currency}${compensation.plus ? ' plus ' + compensation.plus : ''}. Your order is still on its way.`,
      compensation,
      cta: "We'd love another chance"
    },
    premium: {
      title: "Making this right, immediately",
      body: `As a valued customer, we've already processed a ${compensation.amount} ${compensation.currency} credit to your account for this delay. Your satisfaction is our priority.`,
      compensation,
      cta: "Continue tracking"
    }
  };
  
  return templates[tone.style] || templates.warm;
}

function determineChannel(messageType, profile) {
  // Push for most, but SMS for critical
  if (messageType === 'compensation') return ['push', 'sms'];
  if (profile.type === 'vip') return ['push', 'in_app'];
  return ['push'];
}

function determineTiming(messageType, riskAssessment) {
  const timings = {
    early_set: 'immediate',
    proactive: 'within_2_minutes',
    choice: 'immediate',
    compensation: 'immediate'
  };
  return timings[messageType] || 'immediate';
}

function estimateTicketPrevention(messageType) {
  // Based on internal research on proactive messaging effectiveness
  const prevention = {
    early_set: 0.15,      // 15% of potential tickets prevented
    proactive: 0.45,      // 45% prevention
    choice: 0.65,         // 65% - giving agency is powerful
    compensation: 0.80    // 80% - money talks
  };
  return prevention[messageType] || 0;
}

// ============================================================================
// COURIER MESSAGE GENERATION
// ============================================================================

function generateCourierMessage(order, courier, riskAssessment, messageType) {
  const state = getCourierState(courier.courier_id);
  const isExperienced = state.experienceLevel !== 'new';
  
  const messages = {
    nudge: generateCourierNudge(order, courier, riskAssessment, isExperienced),
    urgent: generateCourierUrgent(order, courier, riskAssessment, isExperienced),
    rebatch_explain: generateRebatchExplanation(order, courier, riskAssessment),
    route_change: generateRouteChangeExplanation(order, courier, riskAssessment)
  };
  
  // Update courier state
  state.lastMessageTime = new Date();
  state.messagesThisHour++;
  
  return {
    type: messageType,
    courierId: courier.courier_id,
    channel: 'courier_app',
    message: messages[messageType],
    requiresAck: messageType === 'urgent',
    impactOnCompliance: estimateComplianceImpact(messageType)
  };
}

function generateCourierNudge(order, courier, riskAssessment, isExperienced) {
  const topFactor = getTopRiskFactor(riskAssessment.factors);
  
  if (isExperienced) {
    // Experienced couriers get brief, actionable messages
    return {
      title: "⏱️ Time check",
      body: `Order ${order.order_id.slice(-4)} is at risk. ${getNudgeAction(topFactor)}`,
      action: getNudgeAction(topFactor),
      showTimer: true
    };
  } else {
    // New couriers get more context
    return {
      title: "Heads up on this order",
      body: `Order ${order.order_id.slice(-4)} to ${order.dropoff_area} needs attention. ${getNudgeExplanation(topFactor)}`,
      action: getNudgeAction(topFactor),
      tip: "Confirming pickup quickly helps you get better orders.",
      showTimer: true
    };
  }
}

function generateCourierUrgent(order, courier, riskAssessment, isExperienced) {
  return {
    title: "🚨 Urgent: Customer waiting",
    body: `Order ${order.order_id.slice(-4)} is significantly delayed. Customer has been notified. Please prioritize or confirm if there's an issue.`,
    action: "Confirm status now",
    options: [
      { id: 'on_way', label: "On my way" },
      { id: 'stuck', label: "I'm stuck" },
      { id: 'issue', label: "There's a problem" }
    ],
    urgent: true,
    vibrate: true
  };
}

function generateRebatchExplanation(order, courier, riskAssessment) {
  return {
    title: "Route updated",
    body: "We've adjusted your batch to protect delivery times. Your new route is optimized.",
    explanation: "One order was taking too long at the restaurant, so we've reassigned it to keep your deliveries on track.",
    benefit: "This helps your on-time rating.",
    newRoute: true
  };
}

function generateRouteChangeExplanation(order, courier, riskAssessment) {
  return {
    title: "New stop order",
    body: "Drop-off sequence updated based on real-time conditions.",
    explanation: "Traffic patterns changed — this new order gets everyone their food faster.",
    benefit: "Saves ~5 min total",
    showMap: true
  };
}

function getTopRiskFactor(factors) {
  const sorted = Object.entries(factors).sort((a, b) => b[1] - a[1]);
  return sorted[0] ? sorted[0][0] : 'general';
}

function getNudgeAction(factor) {
  const actions = {
    merchantPrepVariance: "Check with restaurant on prep status.",
    timeSinceCreation: "Customer waiting — confirm pickup ASAP.",
    courierLoadFactor: "Consider completing closest drop first.",
    distanceOverlap: "GPS shows you may be off-route.",
    trafficTimeWindow: "Traffic increasing — move when ready."
  };
  return actions[factor] || "Please check order status.";
}

function getNudgeExplanation(factor) {
  const explanations = {
    merchantPrepVariance: "This restaurant sometimes has longer prep times.",
    timeSinceCreation: "This order has been in the system a while.",
    courierLoadFactor: "You have multiple orders — we're watching timing.",
    distanceOverlap: "The delivery is a bit out of the usual zone.",
    trafficTimeWindow: "Rush hour is starting soon."
  };
  return explanations[factor] || "We're monitoring this order closely.";
}

function estimateComplianceImpact(messageType) {
  const impact = {
    nudge: 0.08,        // 8% improvement in compliance
    urgent: 0.15,       // 15% improvement
    rebatch_explain: 0.12,
    route_change: 0.10
  };
  return impact[messageType] || 0;
}

// ============================================================================
// OPS SIGNAL GENERATION
// ============================================================================

function generateOpsSignal(order, courier, riskAssessment) {
  const severity = riskAssessment.score >= 90 ? 'critical' : 
                   riskAssessment.score >= 80 ? 'high' : 'medium';
  
  return {
    type: 'delay_risk_escalation',
    severity,
    orderId: order.order_id,
    courierId: courier?.courier_id || 'unassigned',
    
    summary: `Order ${order.order_id} at ${riskAssessment.score}% risk`,
    
    details: {
      riskScore: riskAssessment.score,
      riskLevel: riskAssessment.riskLevel,
      topFactors: Object.entries(riskAssessment.factors)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([k, v]) => ({ factor: k, contribution: v })),
      eta: riskAssessment.eta,
      customerNotified: true,
      courierNotified: !!courier
    },
    
    suggestedActions: [
      riskAssessment.score >= 90 ? 'Consider manual intervention' : null,
      'Monitor for next 5 minutes',
      courier ? null : 'Assign backup courier'
    ].filter(Boolean),
    
    timestamp: new Date().toISOString()
  };
}

// ============================================================================
// BATCHING EXPLANATION ENGINE
// ============================================================================

function explainBatchingDecision(batchingEvent, riskAssessment) {
  const { action, reason, orders } = batchingEvent;
  
  const explanations = {
    batch_created: {
      customer: "Your order has been paired with a nearby delivery to optimize the route. Your ETA remains protected.",
      courier: "Two orders bundled — same restaurant area, drop-offs are close. More efficient for you.",
      ops: `Batch created: ${orders?.length || 2} orders. Risk acceptable at ${riskAssessment.score}%.`
    },
    batch_rejected: {
      customer: null, // Don't tell customer about rejected batches
      courier: null,
      ops: `Batch rejected: Would push risk to ${riskAssessment.score}%. Orders kept separate.`
    },
    debatch_triggered: {
      customer: "We've prioritized your order for faster delivery.",
      courier: "One order removed from your batch — we've reassigned it to get it there faster.",
      ops: `De-batch triggered: Order ${orders?.[0]} risk exceeded threshold. Reassigning.`
    }
  };
  
  return explanations[action] || { customer: null, courier: null, ops: 'Unknown batching event' };
}

// ============================================================================
// SUPPORT TICKET MODELING
// ============================================================================

const TICKET_TRIGGERS = {
  // Event -> base probability of generating a ticket
  eta_exceeded_10min: { baseProb: 0.25, category: 'delay' },
  eta_exceeded_20min: { baseProb: 0.55, category: 'delay' },
  eta_exceeded_30min: { baseProb: 0.80, category: 'delay' },
  no_update_15min: { baseProb: 0.35, category: 'communication' },
  wrong_status: { baseProb: 0.40, category: 'accuracy' },
  courier_unresponsive: { baseProb: 0.60, category: 'courier' },
  rebatch_no_explain: { baseProb: 0.30, category: 'confusion' },
  order_reassigned: { baseProb: 0.25, category: 'confusion' }
};

function modelTicketSuppression(events, interventions) {
  let baseTickets = 0;
  let suppressedTickets = 0;
  
  for (const event of events) {
    const trigger = TICKET_TRIGGERS[event.type];
    if (!trigger) continue;
    
    const eventTicketProb = trigger.baseProb;
    baseTickets += eventTicketProb;
    
    // Check if we had an intervention for this event
    const intervention = interventions.find(i => i.eventType === event.type);
    if (intervention) {
      const suppression = intervention.ticketPrevention || 0;
      suppressedTickets += eventTicketProb * suppression;
    }
  }
  
  return {
    baselineTickets: Math.round(baseTickets * 100) / 100,
    suppressedTickets: Math.round(suppressedTickets * 100) / 100,
    actualTickets: Math.round((baseTickets - suppressedTickets) * 100) / 100,
    reductionPercent: baseTickets > 0 
      ? Math.round((suppressedTickets / baseTickets) * 100) 
      : 0
  };
}

/**
 * Estimate ticket reduction per 100 orders based on risk distribution
 */
function estimateTicketReductionPer100Orders(riskDistribution) {
  // Baseline: no proactive intervention
  const baselineTicketsPerRisk = {
    low: 0.02,      // 2% of low-risk orders generate tickets
    medium: 0.08,   // 8% of medium-risk
    high: 0.25,     // 25% of high-risk
    critical: 0.50, // 50% of critical
    extreme: 0.75   // 75% of extreme delays
  };
  
  // With AI intervention
  const interventionTicketsPerRisk = {
    low: 0.01,      // 1% (50% reduction)
    medium: 0.03,   // 3% (62% reduction)
    high: 0.08,     // 8% (68% reduction)
    critical: 0.15, // 15% (70% reduction)
    extreme: 0.25   // 25% (67% reduction)
  };
  
  let baselineTotal = 0;
  let interventionTotal = 0;
  
  for (const [level, count] of Object.entries(riskDistribution)) {
    baselineTotal += count * (baselineTicketsPerRisk[level] || 0);
    interventionTotal += count * (interventionTicketsPerRisk[level] || 0);
  }
  
  return {
    baselineTickets: Math.round(baselineTotal * 10) / 10,
    withIntervention: Math.round(interventionTotal * 10) / 10,
    ticketsAvoided: Math.round((baselineTotal - interventionTotal) * 10) / 10,
    reductionPercent: baselineTotal > 0 
      ? Math.round(((baselineTotal - interventionTotal) / baselineTotal) * 100)
      : 0,
    breakdown: {
      delayTicketsAvoided: Math.round((baselineTotal - interventionTotal) * 0.6 * 10) / 10,
      confusionTicketsAvoided: Math.round((baselineTotal - interventionTotal) * 0.25 * 10) / 10,
      communicationTicketsAvoided: Math.round((baselineTotal - interventionTotal) * 0.15 * 10) / 10
    }
  };
}

// ============================================================================
// BATCH PROCESSING FOR DASHBOARD
// ============================================================================

/**
 * Process all orders and generate orchestrated responses
 */
function orchestrateAllOrders(orders, couriers, currentTime = new Date()) {
  const results = {
    timestamp: currentTime.toISOString(),
    totalOrders: orders.length,
    
    // Aggregated decisions
    customerNotifications: [],
    courierNotifications: [],
    opsSignals: [],
    
    // Suppressed (for transparency)
    suppressedActions: [],
    
    // Risk distribution
    riskDistribution: { low: 0, medium: 0, high: 0, critical: 0, extreme: 0 },
    
    // Ticket modeling
    ticketImpact: null
  };
  
  // Create courier lookup
  const courierMap = new Map(couriers.map(c => [c.courier_id, c]));
  
  for (const order of orders) {
    const riskAssessment = calculateOrderDelayRisk(order, null, null, currentTime);
    results.riskDistribution[riskAssessment.riskLevel]++;
    
    // Assign a courier for simulation
    const assignedCourier = couriers[Math.floor(Math.random() * couriers.length)];
    
    const decision = orchestrateResponse(order, assignedCourier, riskAssessment, {
      isNewOrder: Math.random() > 0.7
    });
    
    if (decision.notifyCustomer) {
      results.customerNotifications.push(decision.notifyCustomer);
    }
    if (decision.notifyCourier) {
      results.courierNotifications.push(decision.notifyCourier);
    }
    if (decision.notifyOps) {
      results.opsSignals.push(decision.notifyOps);
    }
    if (decision.suppressed.length > 0) {
      results.suppressedActions.push(...decision.suppressed.map(s => ({
        ...s,
        orderId: order.order_id
      })));
    }
  }
  
  // Calculate ticket impact
  results.ticketImpact = estimateTicketReductionPer100Orders(results.riskDistribution);
  
  return results;
}

// ============================================================================
// EXPORTS
// ============================================================================

export {
  ORCHESTRATOR_CONFIG,
  orchestrateResponse,
  orchestrateAllOrders,
  generateCustomerMessage,
  generateCourierMessage,
  generateOpsSignal,
  explainBatchingDecision,
  modelTicketSuppression,
  estimateTicketReductionPer100Orders,
  getCustomerProfile,
  getToneProfile,
  getCourierState,
  shouldMessageCourier
};
