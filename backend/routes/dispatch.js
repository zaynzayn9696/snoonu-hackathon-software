/**
 * Dispatch API Routes
 * Endpoints for the Smart Dispatch system
 */

import express from 'express';
import { loadOrders, loadCouriers } from '../services/dataLoader.js';
import { 
  createOptimizedDispatch, 
  calculateBaselineMetrics, 
  calculateOptimizedMetrics,
  compareMetrics,
  clusterOrders,
  DOHA_ZONES
} from '../services/dispatchEngine.js';
import {
  calculateOrderDelayRisk,
  shouldBatchOrders,
  shouldDebatch,
  scoreCourierForOrder,
  generateProactiveSupportTriggers,
  SLA
} from '../services/delayRiskEngine.js';
import {
  runQuickSimulation,
  runDetailedSimulation,
  riskAwareDispatch
} from '../services/monteCarloSimulation.js';
import {
  orchestrateResponse,
  orchestrateAllOrders,
  generateCustomerMessage,
  generateCourierMessage,
  estimateTicketReductionPer100Orders,
  getCustomerProfile,
  getCourierState,
  ORCHESTRATOR_CONFIG
} from '../services/opsOrchestrator.js';

const router = express.Router();

// Cache for loaded data
let ordersCache = null;
let couriersCache = null;
let dispatchCache = null;

/**
 * GET /api/dispatch/data
 * Load and return raw orders and couriers data
 */
router.get('/data', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    res.json({
      success: true,
      orders: ordersCache,
      couriers: couriersCache,
      zones: DOHA_ZONES
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/zones
 * Get zone definitions for Doha
 */
router.get('/zones', (req, res) => {
  res.json({
    success: true,
    zones: DOHA_ZONES
  });
});

/**
 * GET /api/dispatch/clusters
 * Get orders clustered by zone and time window
 */
router.get('/clusters', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    
    const timeWindow = parseInt(req.query.timeWindow) || 10;
    const clusters = clusterOrders(ordersCache, timeWindow);
    
    res.json({
      success: true,
      clusters,
      totalOrders: ordersCache.length,
      clusterCount: Object.keys(clusters).length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/dispatch/optimize
 * Run the optimization algorithm and return results
 */
router.post('/optimize', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const startTime = Date.now();
    
    // Run optimization
    const dispatchResult = createOptimizedDispatch(ordersCache, couriersCache);
    dispatchCache = dispatchResult;
    
    // Calculate metrics
    const baselineMetrics = calculateBaselineMetrics(ordersCache, couriersCache);
    const optimizedMetrics = calculateOptimizedMetrics(dispatchResult);
    const comparison = compareMetrics(baselineMetrics, optimizedMetrics);
    
    const processingTime = Date.now() - startTime;
    
    res.json({
      success: true,
      dispatch: dispatchResult,
      metrics: {
        baseline: baselineMetrics,
        optimized: optimizedMetrics,
        comparison: comparison.improvements
      },
      processingTimeMs: processingTime
    });
  } catch (error) {
    console.error('Optimization error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/results
 * Get cached dispatch results (if available)
 */
router.get('/results', (req, res) => {
  if (!dispatchCache) {
    return res.status(404).json({ 
      success: false, 
      error: 'No dispatch results available. Run /optimize first.' 
    });
  }
  
  res.json({
    success: true,
    dispatch: dispatchCache
  });
});

/**
 * GET /api/dispatch/baseline
 * Calculate baseline metrics only
 */
router.get('/baseline', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const metrics = calculateBaselineMetrics(ordersCache, couriersCache);
    
    res.json({
      success: true,
      metrics
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/batch/:batchId
 * Get details of a specific batch
 */
router.get('/batch/:batchId', (req, res) => {
  if (!dispatchCache) {
    return res.status(404).json({ 
      success: false, 
      error: 'No dispatch results available.' 
    });
  }
  
  const batch = dispatchCache.batches.find(b => b.batchId === req.params.batchId);
  
  if (!batch) {
    return res.status(404).json({ 
      success: false, 
      error: 'Batch not found.' 
    });
  }
  
  res.json({
    success: true,
    batch
  });
});

/**
 * GET /api/dispatch/order/:orderId
 * Get dispatch info for a specific order
 */
router.get('/order/:orderId', (req, res) => {
  if (!dispatchCache) {
    return res.status(404).json({ 
      success: false, 
      error: 'No dispatch results available.' 
    });
  }
  
  for (const batch of dispatchCache.batches) {
    const order = batch.orders.find(o => o.order_id === req.params.orderId);
    if (order) {
      return res.json({
        success: true,
        order,
        batch: {
          batchId: batch.batchId,
          zone: batch.zoneName,
          courier: batch.courier,
          totalOrdersInBatch: batch.orders.length
        }
      });
    }
  }
  
  res.status(404).json({ 
    success: false, 
    error: 'Order not found in dispatch.' 
  });
});

/**
 * GET /api/dispatch/simulation/step
 * Simulate one step of deliveries (for animation)
 */
router.get('/simulation/step', (req, res) => {
  if (!dispatchCache) {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    dispatchCache = createOptimizedDispatch(ordersCache, couriersCache);
  }
  
  const step = parseInt(req.query.step) || 0;
  const batches = dispatchCache.batches;
  
  // Calculate which orders are being delivered at this step
  const activeDeliveries = [];
  const completedDeliveries = [];
  
  batches.forEach(batch => {
    batch.orders.forEach((order, idx) => {
      if (order.eta) {
        const deliveryStep = Math.floor(order.eta.estimatedDeliveryTime / 5); // 5 min steps
        if (deliveryStep === step) {
          activeDeliveries.push({
            orderId: order.order_id,
            batchId: batch.batchId,
            courier: batch.courier,
            dropoff: { lat: order.dropoff_lat, lng: order.dropoff_lng },
            eta: order.eta
          });
        } else if (deliveryStep < step) {
          completedDeliveries.push(order.order_id);
        }
      }
    });
  });
  
  res.json({
    success: true,
    step,
    activeDeliveries,
    completedCount: completedDeliveries.length,
    totalOrders: dispatchCache.summary.totalOrders,
    isComplete: completedDeliveries.length >= dispatchCache.summary.assignedOrders
  });
});

/**
 * POST /api/dispatch/reset
 * Reset all caches
 */
router.post('/reset', (req, res) => {
  ordersCache = null;
  couriersCache = null;
  dispatchCache = null;
  
  res.json({
    success: true,
    message: 'Dispatch cache cleared'
  });
});

// ============================================
// DELAY-RISK-AWARE DISPATCH ENDPOINTS
// ============================================

/**
 * GET /api/dispatch/risk/orders
 * Calculate delay risk scores for all orders
 */
router.get('/risk/orders', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    
    const currentTime = new Date();
    const riskAnalysis = ordersCache.map(order => 
      calculateOrderDelayRisk(order, null, null, currentTime)
    );
    
    // Sort by risk score (highest first)
    riskAnalysis.sort((a, b) => b.score - a.score);
    
    // Summary statistics
    const summary = {
      totalOrders: riskAnalysis.length,
      lowRisk: riskAnalysis.filter(r => r.riskLevel === 'low').length,
      mediumRisk: riskAnalysis.filter(r => r.riskLevel === 'medium').length,
      highRisk: riskAnalysis.filter(r => r.riskLevel === 'high').length,
      criticalRisk: riskAnalysis.filter(r => r.riskLevel === 'critical').length,
      extremeRisk: riskAnalysis.filter(r => r.riskLevel === 'extreme').length,
      avgRiskScore: Math.round(riskAnalysis.reduce((s, r) => s + r.score, 0) / riskAnalysis.length),
      avgPLate: Math.round(riskAnalysis.reduce((s, r) => s + r.p_late, 0) / riskAnalysis.length * 100) / 100
    };
    
    res.json({
      success: true,
      risks: riskAnalysis,
      summary,
      slaThresholds: SLA
    });
  } catch (error) {
    console.error('Risk analysis error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/risk/order/:orderId
 * Get detailed risk analysis for a specific order
 */
router.get('/risk/order/:orderId', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    
    const order = ordersCache.find(o => o.order_id === req.params.orderId);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    
    // Check if order is in a batch
    let courier = null;
    let batchContext = null;
    
    if (dispatchCache) {
      for (const batch of dispatchCache.batches) {
        if (batch.orders.some(o => o.order_id === req.params.orderId)) {
          courier = {
            lat: batch.courier.startLocation?.lat || 25.3,
            lng: batch.courier.startLocation?.lng || 51.5,
            vehicleType: batch.courier.vehicleType,
            capacity: batch.courier.capacity
          };
          batchContext = {
            orderCount: batch.orders.length,
            centroid: {
              lat: batch.orders.reduce((s, o) => s + o.dropoff_lat, 0) / batch.orders.length,
              lng: batch.orders.reduce((s, o) => s + o.dropoff_lng, 0) / batch.orders.length
            }
          };
          break;
        }
      }
    }
    
    const risk = calculateOrderDelayRisk(order, courier, batchContext, new Date());
    
    res.json({
      success: true,
      order,
      risk,
      hasCourier: !!courier,
      batchContext
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/dispatch/risk/batch-decision
 * Evaluate whether two orders should be batched together
 */
router.post('/risk/batch-decision', (req, res) => {
  try {
    const { orderId1, orderId2, courierId } = req.body;
    
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const order1 = ordersCache.find(o => o.order_id === orderId1);
    const order2 = ordersCache.find(o => o.order_id === orderId2);
    const courierData = couriersCache.find(c => c.courier_id === courierId);
    
    if (!order1 || !order2) {
      return res.status(404).json({ success: false, error: 'One or both orders not found' });
    }
    
    const courier = courierData ? {
      lat: courierData.courier_lat,
      lng: courierData.courier_lng,
      vehicleType: courierData.vehicle_type,
      capacity: courierData.bundle_capacity
    } : {
      lat: 25.3,
      lng: 51.5,
      vehicleType: 'motorbike',
      capacity: 3
    };
    
    const decision = shouldBatchOrders(order1, order2, courier, new Date());
    
    res.json({
      success: true,
      decision
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/dispatch/simulation/monte-carlo
 * Run Monte Carlo simulation comparing baseline vs risk-aware dispatch
 */
router.post('/simulation/monte-carlo', async (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const { detailed = false } = req.body;
    const startTime = Date.now();
    
    const results = detailed 
      ? runDetailedSimulation(ordersCache, couriersCache)
      : runQuickSimulation(ordersCache, couriersCache);
    
    const processingTime = Date.now() - startTime;
    
    res.json({
      success: true,
      simulation: results,
      processingTimeMs: processingTime
    });
  } catch (error) {
    console.error('Simulation error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/proactive-alerts
 * Generate proactive support triggers based on current risk state
 */
router.get('/proactive-alerts', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    
    // Get dispatch if available
    const batches = dispatchCache?.batches || [];
    
    const triggers = generateProactiveSupportTriggers(ordersCache, batches, new Date());
    
    // Group by priority
    const grouped = {
      critical: triggers.filter(t => t.priority === 'critical'),
      high: triggers.filter(t => t.priority === 'high'),
      medium: triggers.filter(t => t.priority === 'medium')
    };
    
    res.json({
      success: true,
      alerts: triggers,
      grouped,
      summary: {
        total: triggers.length,
        critical: grouped.critical.length,
        high: grouped.high.length,
        medium: grouped.medium.length,
        proactiveCommsPending: triggers.filter(t => t.triggerType === 'PROACTIVE_DELAY_WARNING').length,
        compensationCandidates: triggers.filter(t => t.triggerType === 'COMPENSATION_CANDIDATE').length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/dispatch/optimize-v2
 * Run risk-aware optimization (advanced version)
 */
router.post('/optimize-v2', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const startTime = Date.now();
    
    // Run risk-aware dispatch
    const currentTime = new Date();
    const riskAwareResult = riskAwareDispatch(ordersCache, couriersCache, currentTime);
    
    // Calculate risk scores for all assigned orders
    const orderRisks = riskAwareResult.assignments.map(a => {
      const batchContext = {
        orderCount: a.batchSize,
        centroid: null
      };
      return calculateOrderDelayRisk(a.order, a.courier, batchContext, currentTime);
    });
    
    // Run baseline for comparison
    const baselineResult = createOptimizedDispatch(ordersCache, couriersCache);
    
    const processingTime = Date.now() - startTime;
    
    // Compute comparison metrics
    const riskStats = {
      avgRiskScore: Math.round(orderRisks.reduce((s, r) => s + r.score, 0) / orderRisks.length),
      avgPLate: Math.round(orderRisks.reduce((s, r) => s + r.p_late, 0) / orderRisks.length * 100),
      highRiskOrders: orderRisks.filter(r => r.score > 60).length,
      criticalOrders: orderRisks.filter(r => r.score > 80).length,
      ordersLikelyLate: orderRisks.filter(r => r.p_late > 0.5).length
    };
    
    res.json({
      success: true,
      riskAwareDispatch: {
        assignments: riskAwareResult.assignments.length,
        batches: riskAwareResult.batches.length,
        riskStats
      },
      orderRisks: orderRisks.slice(0, 10), // Top 10 for display
      comparison: {
        baseline: {
          batches: baselineResult.batches.length,
          totalOrders: baselineResult.summary.totalOrders
        },
        riskAware: {
          batches: riskAwareResult.batches.length,
          assignedOrders: riskAwareResult.assignments.length
        }
      },
      processingTimeMs: processingTime
    });
  } catch (error) {
    console.error('Risk-aware optimization error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/courier-scores/:orderId
 * Get courier scoring for a specific order (shows matching logic)
 */
router.get('/courier-scores/:orderId', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const order = ordersCache.find(o => o.order_id === req.params.orderId);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    
    const currentTime = new Date();
    
    const courierScores = couriersCache.map(courier => {
      const courierObj = {
        lat: courier.courier_lat,
        lng: courier.courier_lng,
        vehicleType: courier.vehicle_type,
        capacity: courier.bundle_capacity,
        onTimeRate: 0.8 + Math.random() * 0.15 // Simulated historical performance
      };
      
      const score = scoreCourierForOrder(courierObj, order, currentTime);
      
      return {
        courierId: courier.courier_id,
        ...score,
        area: courier.starting_area_hint
      };
    }).sort((a, b) => b.score - a.score);
    
    res.json({
      success: true,
      order: {
        id: order.order_id,
        pickup: order.pickup_restaurant,
        dropoff: order.dropoff_area
      },
      courierScores: courierScores.slice(0, 10), // Top 10
      bestMatch: courierScores[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================================================
// OPERATIONS ORCHESTRATOR ENDPOINTS
// ============================================================================

/**
 * GET /api/dispatch/orchestrator/overview
 * Get full orchestration overview - all notifications and ticket impact
 */
router.get('/orchestrator/overview', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const result = orchestrateAllOrders(ordersCache, couriersCache, new Date());
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/dispatch/orchestrator/decide
 * Get orchestration decision for a specific order
 */
router.post('/orchestrator/decide', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const { orderId, courierId, context } = req.body;
    
    const order = ordersCache.find(o => o.order_id === orderId);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    
    const courier = courierId 
      ? couriersCache.find(c => c.courier_id === courierId)
      : couriersCache[0];
    
    const riskAssessment = calculateOrderDelayRisk(order, null, null, new Date());
    const decision = orchestrateResponse(order, courier, riskAssessment, context || {});
    
    res.json({
      success: true,
      decision,
      riskAssessment
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/orchestrator/customer-messages
 * Get all pending customer messages
 */
router.get('/orchestrator/customer-messages', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const result = orchestrateAllOrders(ordersCache, couriersCache, new Date());
    
    res.json({
      success: true,
      totalOrders: result.totalOrders,
      messagesGenerated: result.customerNotifications.length,
      messages: result.customerNotifications,
      byType: {
        early_set: result.customerNotifications.filter(m => m.type === 'early_set').length,
        proactive: result.customerNotifications.filter(m => m.type === 'proactive').length,
        choice: result.customerNotifications.filter(m => m.type === 'choice').length,
        compensation: result.customerNotifications.filter(m => m.type === 'compensation').length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/orchestrator/courier-messages
 * Get all pending courier messages
 */
router.get('/orchestrator/courier-messages', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const result = orchestrateAllOrders(ordersCache, couriersCache, new Date());
    
    res.json({
      success: true,
      totalOrders: result.totalOrders,
      messagesGenerated: result.courierNotifications.length,
      messages: result.courierNotifications,
      byType: {
        nudge: result.courierNotifications.filter(m => m.type === 'nudge').length,
        urgent: result.courierNotifications.filter(m => m.type === 'urgent').length,
        rebatch_explain: result.courierNotifications.filter(m => m.type === 'rebatch_explain').length,
        route_change: result.courierNotifications.filter(m => m.type === 'route_change').length
      },
      suppressedCount: result.suppressedActions.filter(s => s.type?.includes('courier')).length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/orchestrator/ops-signals
 * Get all ops team escalation signals
 */
router.get('/orchestrator/ops-signals', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const result = orchestrateAllOrders(ordersCache, couriersCache, new Date());
    
    res.json({
      success: true,
      totalOrders: result.totalOrders,
      escalationsGenerated: result.opsSignals.length,
      signals: result.opsSignals,
      bySeverity: {
        critical: result.opsSignals.filter(s => s.severity === 'critical').length,
        high: result.opsSignals.filter(s => s.severity === 'high').length,
        medium: result.opsSignals.filter(s => s.severity === 'medium').length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/orchestrator/ticket-impact
 * Get detailed ticket suppression modeling
 */
router.get('/orchestrator/ticket-impact', (req, res) => {
  try {
    if (!ordersCache) ordersCache = loadOrders();
    if (!couriersCache) couriersCache = loadCouriers();
    
    const result = orchestrateAllOrders(ordersCache, couriersCache, new Date());
    
    // Scale to 100 orders for consistent reporting
    const scaleFactor = 100 / result.totalOrders;
    const scaledDistribution = {};
    for (const [level, count] of Object.entries(result.riskDistribution)) {
      scaledDistribution[level] = Math.round(count * scaleFactor);
    }
    
    const ticketImpact = estimateTicketReductionPer100Orders(scaledDistribution);
    
    res.json({
      success: true,
      ordersAnalyzed: result.totalOrders,
      riskDistribution: result.riskDistribution,
      scaledTo100: scaledDistribution,
      ticketImpact,
      interventionsSent: {
        customerMessages: result.customerNotifications.length,
        courierMessages: result.courierNotifications.length,
        opsEscalations: result.opsSignals.length
      },
      costSavings: {
        ticketCostQAR: 15, // Average cost per support ticket
        monthlySavingsQAR: Math.round(ticketImpact.ticketsAvoided * 15 * 30),
        yearlySavingsQAR: Math.round(ticketImpact.ticketsAvoided * 15 * 365)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/dispatch/orchestrator/config
 * Get orchestrator configuration
 */
router.get('/orchestrator/config', (req, res) => {
  res.json({
    success: true,
    config: ORCHESTRATOR_CONFIG
  });
});

/**
 * POST /api/dispatch/orchestrator/simulate-scenario
 * Simulate a specific delay scenario
 */
router.post('/orchestrator/simulate-scenario', (req, res) => {
  try {
    const { 
      riskLevel = 'high',
      customerType = 'new',
      hasCourier = true,
      batchingEvent = null 
    } = req.body;
    
    // Create mock order with specified risk
    const riskScores = { low: 20, medium: 45, high: 70, critical: 85, extreme: 95 };
    const mockOrder = {
      order_id: 'DEMO-001',
      pickup_restaurant: 'Al Shami Restaurant',
      dropoff_area: 'West Bay',
      customer_id: `CUST-00${Math.floor(Math.random() * 5) + 1}`,
      pickup_lat: 25.3,
      pickup_lng: 51.5,
      dropoff_lat: 25.32,
      dropoff_lng: 51.52
    };
    
    const mockCourier = hasCourier ? {
      courier_id: 'COURIER-001',
      courier_lat: 25.29,
      courier_lng: 51.49,
      vehicle_type: 'motorcycle'
    } : null;
    
    // Create risk assessment matching requested level
    const mockRisk = {
      score: riskScores[riskLevel] || 50,
      riskLevel,
      factors: {
        merchantPrepVariance: 20,
        timeSinceCreation: 15,
        courierLoadFactor: 10,
        distanceOverlap: 5,
        trafficTimeWindow: 10
      },
      eta: {
        optimistic: 20,
        expected: 30,
        pessimistic: 45,
        p95: 50
      }
    };
    
    const decision = orchestrateResponse(mockOrder, mockCourier, mockRisk, {
      isNewOrder: customerType === 'new',
      batchingEvent
    });
    
    res.json({
      success: true,
      scenario: { riskLevel, customerType, hasCourier, batchingEvent },
      decision,
      explanation: generateScenarioExplanation(decision)
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

function generateScenarioExplanation(decision) {
  const parts = [];
  
  if (decision.notifyCustomer) {
    parts.push(`Customer receives "${decision.notifyCustomer.type}" message via ${decision.notifyCustomer.channel.join(', ')}`);
  }
  if (decision.notifyCourier) {
    parts.push(`Courier receives "${decision.notifyCourier.type}" alert${decision.notifyCourier.requiresAck ? ' (requires acknowledgment)' : ''}`);
  }
  if (decision.notifyOps) {
    parts.push(`Ops team sees ${decision.notifyOps.severity} severity escalation`);
  }
  if (decision.suppressed.length > 0) {
    parts.push(`${decision.suppressed.length} action(s) suppressed to avoid notification fatigue`);
  }
  
  return parts.length > 0 ? parts : ['No immediate action needed at this risk level'];
}

export default router;
