/**
 * DELAY-RISK-AWARE DISPATCH ENGINE
 * 
 * Core Innovation: Every order has a continuously updated delay risk score.
 * Batching and courier assignment optimize to minimize P(late > SLA), not just average ETA.
 * 
 * The key insight: Average ETA optimization HIDES extreme delays.
 * A system optimizing for avg 18min might have 15% of orders at 45min+.
 * We optimize for P95 and extreme delay elimination.
 */

// Risk factors with empirical weights (based on delivery operations research)
const RISK_WEIGHTS = {
  merchantPrepVariance: 0.25,    // High variance restaurants are risky
  courierLoadFactor: 0.20,      // More orders = more risk per order
  distanceOverlap: 0.15,        // Poor route overlap increases risk
  timeSinceCreation: 0.25,      // Orders aging in queue = compounding risk
  vehicleTypeMismatch: 0.10,    // Wrong vehicle for conditions
  trafficTimeWindow: 0.05       // Rush hour multiplier
};

// Merchant prep time distributions (mean, stddev in minutes) by category
const MERCHANT_PREP_PROFILES = {
  'fast-food': { mean: 8, stddev: 3, p95: 14 },
  'casual-dining': { mean: 15, stddev: 5, p95: 25 },
  'fine-dining': { mean: 25, stddev: 8, p95: 40 },
  'grocery': { mean: 5, stddev: 2, p95: 9 },
  'pharmacy': { mean: 3, stddev: 1, p95: 5 },
  'default': { mean: 12, stddev: 4, p95: 20 }
};

// Vehicle performance profiles
const VEHICLE_PROFILES = {
  'bike': { avgSpeedKmh: 15, capacityOrders: 2, trafficImpact: 0.1 },
  'motorbike': { avgSpeedKmh: 25, capacityOrders: 3, trafficImpact: 0.3 },
  'car': { avgSpeedKmh: 30, capacityOrders: 5, trafficImpact: 0.6 }
};

// SLA thresholds (minutes)
const SLA = {
  target: 30,      // Promise to customer
  warning: 25,     // Internal alert threshold
  critical: 35,    // Escalation threshold
  extreme: 45      // Compensation threshold
};

/**
 * Calculate delay risk score for a single order
 * Returns: { score: 0-100, factors: {...}, p_late: 0-1, eta_distribution: {...} }
 */
function calculateOrderDelayRisk(order, assignedCourier = null, batchContext = null, currentTime = null) {
  const now = currentTime || new Date();
  const orderTime = parseOrderTime(order.created_time, now);
  const timeSinceCreation = (now - orderTime) / 60000; // minutes
  
  // Get merchant prep profile
  const merchantProfile = getMerchantProfile(order.pickup_restaurant);
  
  // Calculate individual risk factors
  const factors = {};
  
  // 1. Merchant prep variance risk
  const prepCoefficientOfVariation = merchantProfile.stddev / merchantProfile.mean;
  factors.merchantPrepVariance = Math.min(prepCoefficientOfVariation * 50, 100);
  
  // 2. Time since creation risk (exponential growth after 5 min)
  factors.timeSinceCreation = calculateTimeDecayRisk(timeSinceCreation);
  
  // 3. Courier load factor risk (if assigned)
  factors.courierLoadFactor = 0;
  if (assignedCourier && batchContext) {
    const loadRatio = batchContext.orderCount / assignedCourier.capacity;
    factors.courierLoadFactor = loadRatio > 0.8 ? (loadRatio - 0.5) * 100 : loadRatio * 30;
  }
  
  // 4. Distance overlap risk (how well does this order fit the batch?)
  factors.distanceOverlap = 0;
  if (batchContext && batchContext.centroid) {
    const distFromCentroid = haversineDistance(
      order.dropoff_lat, order.dropoff_lng,
      batchContext.centroid.lat, batchContext.centroid.lng
    );
    factors.distanceOverlap = Math.min(distFromCentroid * 15, 100); // 6.6km+ = max risk
  }
  
  // 5. Vehicle type mismatch
  factors.vehicleTypeMismatch = 0;
  if (assignedCourier) {
    const profile = VEHICLE_PROFILES[assignedCourier.vehicleType] || VEHICLE_PROFILES.motorbike;
    if (batchContext && batchContext.orderCount > profile.capacityOrders) {
      factors.vehicleTypeMismatch = 80;
    }
  }
  
  // 6. Traffic time window
  factors.trafficTimeWindow = calculateTrafficRisk(now);
  
  // Calculate weighted risk score
  let weightedScore = 0;
  for (const [factor, weight] of Object.entries(RISK_WEIGHTS)) {
    weightedScore += (factors[factor] || 0) * weight;
  }
  
  // Calculate probability of being late (using normal distribution approximation)
  const etaEstimate = estimateETA(order, assignedCourier, batchContext, merchantProfile);
  const p_late = calculateProbabilityLate(etaEstimate, SLA.target);
  
  // Boost risk score if P(late) is high
  const riskScore = Math.min(weightedScore * (1 + p_late), 100);
  
  return {
    orderId: order.order_id,
    score: Math.round(riskScore),
    riskLevel: getRiskLevel(riskScore),
    factors,
    p_late: Math.round(p_late * 100) / 100,
    eta: {
      optimistic: Math.round(etaEstimate.p10),
      expected: Math.round(etaEstimate.mean),
      pessimistic: Math.round(etaEstimate.p90),
      p95: Math.round(etaEstimate.p95)
    },
    slaStatus: getSLAStatus(etaEstimate, SLA),
    timeSinceCreation: Math.round(timeSinceCreation),
    recommendations: generateRiskRecommendations(riskScore, factors, p_late)
  };
}

/**
 * Estimate ETA with distribution (not just point estimate)
 */
function estimateETA(order, courier, batchContext, merchantProfile) {
  const prep = merchantProfile || getMerchantProfile(order.pickup_restaurant);
  
  // Base travel time calculation
  const pickupToDropoff = haversineDistance(
    order.pickup_lat, order.pickup_lng,
    order.dropoff_lat, order.dropoff_lng
  );
  
  let courierToPickup = 0;
  let vehicleSpeed = 25; // default motorbike
  
  if (courier) {
    courierToPickup = haversineDistance(
      courier.lat, courier.lng,
      order.pickup_lat, order.pickup_lng
    );
    const profile = VEHICLE_PROFILES[courier.vehicleType] || VEHICLE_PROFILES.motorbike;
    vehicleSpeed = profile.avgSpeedKmh;
  }
  
  // Batch penalty: each additional order adds ~3-5 min
  const batchPenalty = batchContext ? (batchContext.orderCount - 1) * 4 : 0;
  const batchPenaltyStddev = batchContext ? (batchContext.orderCount - 1) * 1.5 : 0;
  
  // Travel time in minutes
  const travelTimeMean = ((courierToPickup + pickupToDropoff) / vehicleSpeed) * 60;
  const travelTimeStddev = travelTimeMean * 0.2; // 20% variance in travel
  
  // Total ETA distribution (sum of independent normals)
  const totalMean = prep.mean + travelTimeMean + batchPenalty;
  const totalStddev = Math.sqrt(
    Math.pow(prep.stddev, 2) + 
    Math.pow(travelTimeStddev, 2) + 
    Math.pow(batchPenaltyStddev, 2)
  );
  
  return {
    mean: totalMean,
    stddev: totalStddev,
    p10: totalMean - 1.28 * totalStddev,
    p50: totalMean,
    p90: totalMean + 1.28 * totalStddev,
    p95: totalMean + 1.645 * totalStddev
  };
}

/**
 * Calculate probability of being late given ETA distribution and SLA
 */
function calculateProbabilityLate(etaDist, slaTarget) {
  // Using standard normal CDF approximation
  const z = (slaTarget - etaDist.mean) / etaDist.stddev;
  const p_onTime = normalCDF(z);
  return 1 - p_onTime;
}

/**
 * Standard normal CDF approximation (Abramowitz and Stegun)
 */
function normalCDF(x) {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);
  
  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x / 2);
  
  return 0.5 * (1.0 + sign * y);
}

/**
 * Haversine distance in km
 */
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

/**
 * Parse order time string to Date
 */
function parseOrderTime(timeStr, referenceDate) {
  const [hours, minutes, seconds] = timeStr.split(':').map(Number);
  const date = new Date(referenceDate);
  date.setHours(hours, minutes, seconds || 0, 0);
  return date;
}

/**
 * Get merchant prep profile based on restaurant name heuristics
 */
function getMerchantProfile(restaurantName) {
  const name = restaurantName.toLowerCase();
  if (name.includes('pharmacy') || name.includes('medical')) return MERCHANT_PREP_PROFILES.pharmacy;
  if (name.includes('grocery') || name.includes('market') || name.includes('carrefour')) return MERCHANT_PREP_PROFILES.grocery;
  if (name.includes('mcdonald') || name.includes('burger') || name.includes('kfc') || name.includes('pizza')) return MERCHANT_PREP_PROFILES['fast-food'];
  if (name.includes('fine') || name.includes('gourmet') || name.includes('steakhouse')) return MERCHANT_PREP_PROFILES['fine-dining'];
  return MERCHANT_PREP_PROFILES['casual-dining'];
}

/**
 * Calculate time decay risk - exponential growth after threshold
 */
function calculateTimeDecayRisk(minutesSinceCreation) {
  if (minutesSinceCreation < 3) return 0;
  if (minutesSinceCreation < 5) return minutesSinceCreation * 4;
  if (minutesSinceCreation < 10) return 20 + (minutesSinceCreation - 5) * 8;
  return Math.min(60 + (minutesSinceCreation - 10) * 4, 100);
}

/**
 * Calculate traffic risk based on time of day
 */
function calculateTrafficRisk(time) {
  const hour = time.getHours();
  // Rush hours in Doha: 7-9am, 12-2pm, 5-8pm
  if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 20)) return 80;
  if ((hour >= 12 && hour < 14)) return 50;
  if (hour >= 22 || hour < 6) return 10;
  return 30;
}

/**
 * Get risk level label
 */
function getRiskLevel(score) {
  if (score < 20) return 'low';
  if (score < 40) return 'medium';
  if (score < 60) return 'high';
  if (score < 80) return 'critical';
  return 'extreme';
}

/**
 * Get SLA status
 */
function getSLAStatus(etaDist, sla) {
  if (etaDist.p95 <= sla.target) return 'safe';
  if (etaDist.mean <= sla.target) return 'at_risk';
  if (etaDist.mean <= sla.critical) return 'likely_late';
  return 'will_breach';
}

/**
 * Generate actionable recommendations based on risk factors
 */
function generateRiskRecommendations(score, factors, pLate) {
  const recs = [];
  
  if (factors.timeSinceCreation > 40) {
    recs.push({ priority: 'high', action: 'EXPEDITE', message: 'Order aging in queue - prioritize assignment' });
  }
  
  if (factors.merchantPrepVariance > 50) {
    recs.push({ priority: 'medium', action: 'PREP_CHECK', message: 'High-variance merchant - consider prep status check' });
  }
  
  if (factors.courierLoadFactor > 60) {
    recs.push({ priority: 'high', action: 'DE_BATCH', message: 'Courier overloaded - consider splitting batch' });
  }
  
  if (factors.distanceOverlap > 50) {
    recs.push({ priority: 'medium', action: 'RE_BATCH', message: 'Poor route fit - consider reassignment to better batch' });
  }
  
  if (pLate > 0.5) {
    recs.push({ priority: 'critical', action: 'PROACTIVE_COMMS', message: 'High delay probability - send proactive customer update' });
  }
  
  if (pLate > 0.8) {
    recs.push({ priority: 'critical', action: 'SUPPORT_ALERT', message: 'Near-certain delay - prepare support team' });
  }
  
  return recs;
}

/**
 * DYNAMIC BATCHING DECISION ENGINE
 * 
 * Decides whether to batch orders, and when to de-batch or re-batch
 * Key innovation: Batching is not always good. We optimize for delay risk, not just efficiency.
 */
function shouldBatchOrders(order1, order2, courier, currentTime) {
  const risk1_solo = calculateOrderDelayRisk(order1, courier, { orderCount: 1 }, currentTime);
  const risk2_solo = calculateOrderDelayRisk(order2, courier, { orderCount: 1 }, currentTime);
  
  // Calculate centroid for batched scenario
  const centroid = {
    lat: (order1.dropoff_lat + order2.dropoff_lat) / 2,
    lng: (order1.dropoff_lng + order2.dropoff_lng) / 2
  };
  
  const batchContext = { orderCount: 2, centroid };
  const risk1_batched = calculateOrderDelayRisk(order1, courier, batchContext, currentTime);
  const risk2_batched = calculateOrderDelayRisk(order2, courier, batchContext, currentTime);
  
  // Decision criteria:
  // 1. Neither order should have P(late) > 0.3 when batched
  // 2. Combined risk should not exceed threshold
  // 3. Distance overlap must be reasonable
  
  const maxPLateAllowed = 0.3;
  const maxRiskScoreAllowed = 60;
  
  const batchingViolatesP_Late = risk1_batched.p_late > maxPLateAllowed || risk2_batched.p_late > maxPLateAllowed;
  const batchingExceedsRisk = risk1_batched.score > maxRiskScoreAllowed || risk2_batched.score > maxRiskScoreAllowed;
  
  // Check distance overlap - orders should be within 3km of each other for drops
  const dropoffDistance = haversineDistance(
    order1.dropoff_lat, order1.dropoff_lng,
    order2.dropoff_lat, order2.dropoff_lng
  );
  const pickupDistance = haversineDistance(
    order1.pickup_lat, order1.pickup_lng,
    order2.pickup_lat, order2.pickup_lng
  );
  
  const poorOverlap = dropoffDistance > 3 || pickupDistance > 2;
  
  // Calculate efficiency gain
  const soloDistance = 
    haversineDistance(courier.lat, courier.lng, order1.pickup_lat, order1.pickup_lng) +
    haversineDistance(order1.pickup_lat, order1.pickup_lng, order1.dropoff_lat, order1.dropoff_lng) +
    haversineDistance(courier.lat, courier.lng, order2.pickup_lat, order2.pickup_lng) +
    haversineDistance(order2.pickup_lat, order2.pickup_lng, order2.dropoff_lat, order2.dropoff_lng);
  
  // Batched route estimation (simplified)
  const batchedDistance = 
    haversineDistance(courier.lat, courier.lng, order1.pickup_lat, order1.pickup_lng) +
    haversineDistance(order1.pickup_lat, order1.pickup_lng, order2.pickup_lat, order2.pickup_lng) +
    haversineDistance(order2.pickup_lat, order2.pickup_lng, order1.dropoff_lat, order1.dropoff_lng) +
    haversineDistance(order1.dropoff_lat, order1.dropoff_lng, order2.dropoff_lat, order2.dropoff_lng);
  
  const efficiencyGain = (soloDistance - batchedDistance) / soloDistance;
  
  return {
    shouldBatch: !batchingViolatesP_Late && !batchingExceedsRisk && !poorOverlap,
    reason: batchingViolatesP_Late ? 'P(late) exceeds threshold' :
            batchingExceedsRisk ? 'Risk score too high' :
            poorOverlap ? 'Poor geographic overlap' : 'Batching approved',
    metrics: {
      risk1_solo: risk1_solo.score,
      risk1_batched: risk1_batched.score,
      risk2_solo: risk2_solo.score,
      risk2_batched: risk2_batched.score,
      pLate1_batched: risk1_batched.p_late,
      pLate2_batched: risk2_batched.p_late,
      efficiencyGain: Math.round(efficiencyGain * 100),
      dropoffDistance: Math.round(dropoffDistance * 10) / 10,
      pickupDistance: Math.round(pickupDistance * 10) / 10
    }
  };
}

/**
 * Check if a batch should be split (de-batched) due to risk escalation
 */
function shouldDebatch(batch, currentTime) {
  const risks = batch.orders.map(order => 
    calculateOrderDelayRisk(order, batch.courier, { 
      orderCount: batch.orders.length,
      centroid: batch.centroid 
    }, currentTime)
  );
  
  const highRiskOrders = risks.filter(r => r.score > 60 || r.p_late > 0.4);
  const criticalOrders = risks.filter(r => r.score > 80 || r.p_late > 0.6);
  
  return {
    shouldDebatch: criticalOrders.length > 0 || highRiskOrders.length >= batch.orders.length / 2,
    criticalOrderIds: criticalOrders.map(r => r.orderId),
    highRiskOrderIds: highRiskOrders.map(r => r.orderId),
    reason: criticalOrders.length > 0 ? 'Critical risk orders detected' :
            highRiskOrders.length >= batch.orders.length / 2 ? 'Majority of batch at high risk' : 
            'Batch risk acceptable',
    riskDetails: risks
  };
}

/**
 * COURIER MATCHING BEYOND NEAREST DISTANCE
 * 
 * Considers:
 * 1. Current load and remaining capacity
 * 2. Vehicle type suitability
 * 3. Historical performance (on-time rate)
 * 4. Current delay risk of existing orders
 * 5. Direction of travel (are they heading toward pickup?)
 */
function scoreCourierForOrder(courier, order, currentTime) {
  const distance = haversineDistance(
    courier.lat, courier.lng,
    order.pickup_lat, order.pickup_lng
  );
  
  const vehicleProfile = VEHICLE_PROFILES[courier.vehicleType] || VEHICLE_PROFILES.motorbike;
  
  // Base score from distance (inverse, closer = higher score)
  let score = Math.max(0, 100 - distance * 20);
  
  // Capacity factor
  const currentLoad = courier.currentOrders?.length || 0;
  const capacityRemaining = vehicleProfile.capacityOrders - currentLoad;
  if (capacityRemaining <= 0) return { score: 0, reason: 'No capacity' };
  score *= (capacityRemaining / vehicleProfile.capacityOrders);
  
  // Vehicle suitability for conditions
  const trafficRisk = calculateTrafficRisk(currentTime);
  if (trafficRisk > 50 && courier.vehicleType === 'car') {
    score *= 0.7; // Cars penalized in traffic
  }
  if (trafficRisk > 50 && courier.vehicleType === 'bike') {
    score *= 1.2; // Bikes favored in traffic
  }
  
  // Existing batch risk - don't overload already-risky batches
  if (courier.currentOrders && courier.currentOrders.length > 0) {
    const currentBatchRisk = courier.currentOrders.reduce((sum, o) => {
      const risk = calculateOrderDelayRisk(o, courier, { orderCount: currentLoad }, currentTime);
      return sum + risk.score;
    }, 0) / currentLoad;
    
    if (currentBatchRisk > 50) {
      score *= 0.5; // Heavy penalty for adding to risky batch
    }
  }
  
  // Historical performance bonus (simulated)
  const onTimeRate = courier.onTimeRate || 0.85;
  score *= (0.5 + onTimeRate * 0.5);
  
  return {
    score: Math.round(score),
    distance: Math.round(distance * 10) / 10,
    capacityRemaining,
    vehicleType: courier.vehicleType,
    estimatedPickupTime: Math.round((distance / vehicleProfile.avgSpeedKmh) * 60)
  };
}

/**
 * PROACTIVE SUPPORT TRIGGER ENGINE
 * 
 * Generates alerts BEFORE customers complain
 */
function generateProactiveSupportTriggers(orders, batches, currentTime) {
  const triggers = [];
  
  for (const order of orders) {
    const batch = batches.find(b => b.orders.some(o => o.order_id === order.order_id));
    const batchContext = batch ? { orderCount: batch.orders.length, centroid: batch.centroid } : null;
    const courier = batch?.courier || null;
    
    const risk = calculateOrderDelayRisk(order, courier, batchContext, currentTime);
    
    // Trigger proactive communication based on risk
    if (risk.p_late > 0.5 && risk.slaStatus !== 'safe') {
      triggers.push({
        orderId: order.order_id,
        triggerType: risk.p_late > 0.7 ? 'PROACTIVE_DELAY_WARNING' : 'ETA_UPDATE',
        priority: risk.p_late > 0.7 ? 'high' : 'medium',
        customerMessage: generateCustomerMessage(order, risk),
        internalAlert: generateInternalAlert(order, risk),
        suggestedAction: risk.recommendations[0]?.action || 'MONITOR',
        riskDetails: risk
      });
    }
    
    // Trigger for extreme delays
    if (risk.eta.p95 > SLA.extreme) {
      triggers.push({
        orderId: order.order_id,
        triggerType: 'COMPENSATION_CANDIDATE',
        priority: 'critical',
        customerMessage: generateCompensationMessage(order, risk),
        internalAlert: {
          type: 'ESCALATION',
          message: `Order ${order.order_id} likely to exceed ${SLA.extreme}min - compensation prep needed`,
          eta_p95: risk.eta.p95
        },
        suggestedAction: 'PREPARE_COMPENSATION',
        riskDetails: risk
      });
    }
  }
  
  return triggers;
}

function generateCustomerMessage(order, risk) {
  if (risk.p_late > 0.7) {
    return {
      type: 'proactive_delay',
      title: 'Quick update on your order',
      body: `We're working hard to get your order to you. Due to high demand, your delivery may take a few extra minutes. Current estimate: ${risk.eta.expected}-${risk.eta.pessimistic} min.`,
      tone: 'apologetic_proactive'
    };
  }
  return {
    type: 'eta_update',
    title: 'Your order is on the way!',
    body: `Estimated arrival: ${risk.eta.expected} minutes. We'll keep you updated!`,
    tone: 'informative'
  };
}

function generateCompensationMessage(order, risk) {
  return {
    type: 'compensation_offer',
    title: "We're sorry for the wait",
    body: `Your order is taking longer than expected. As a thank you for your patience, we've added a 10 QAR credit to your account for your next order.`,
    tone: 'apologetic_compensatory',
    compensation: { type: 'credit', amount: 10, currency: 'QAR' }
  };
}

function generateInternalAlert(order, risk) {
  return {
    type: risk.p_late > 0.7 ? 'HIGH_RISK_ORDER' : 'ELEVATED_RISK',
    orderId: order.order_id,
    message: `Order at ${Math.round(risk.p_late * 100)}% delay probability`,
    factors: Object.entries(risk.factors)
      .filter(([_, v]) => v > 30)
      .map(([k, v]) => `${k}: ${Math.round(v)}`)
      .join(', '),
    recommendations: risk.recommendations
  };
}

export {
  calculateOrderDelayRisk,
  shouldBatchOrders,
  shouldDebatch,
  scoreCourierForOrder,
  generateProactiveSupportTriggers,
  estimateETA,
  haversineDistance,
  SLA,
  RISK_WEIGHTS,
  MERCHANT_PREP_PROFILES,
  VEHICLE_PROFILES
};
