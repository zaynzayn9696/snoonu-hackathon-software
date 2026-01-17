/**
 * Snoonu Smart Dispatch Engine
 * AI-powered multi-drop delivery optimization
 */

// Haversine formula to calculate distance between two coordinates in km
export function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

// Parse time string "HH:MM:SS" to minutes since midnight
export function parseTime(timeStr) {
  const parts = timeStr.split(':');
  return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

// Convert minutes to "HH:MM" format
export function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/**
 * Define geographic zones in Doha for clustering
 */
export const DOHA_ZONES = {
  'al-sadd': { 
    name: 'Al Sadd / Bin Mahmoud', 
    center: { lat: 25.286, lng: 51.497 },
    radius: 2.5 
  },
  'west-bay': { 
    name: 'West Bay / Dafna', 
    center: { lat: 25.330, lng: 51.532 },
    radius: 2.5 
  },
  'the-pearl': { 
    name: 'The Pearl', 
    center: { lat: 25.366, lng: 51.549 },
    radius: 2.0 
  },
  'msheireb': { 
    name: 'Msheireb / Souq Waqif', 
    center: { lat: 25.287, lng: 51.534 },
    radius: 2.0 
  },
  'al-waab': { 
    name: 'Al Waab / Aziziya', 
    center: { lat: 25.262, lng: 51.452 },
    radius: 3.0 
  },
  'lusail': { 
    name: 'Lusail Marina / Fox Hills', 
    center: { lat: 25.418, lng: 51.526 },
    radius: 2.5 
  },
  'najma': { 
    name: 'Najma / Al Hilal / Old Airport', 
    center: { lat: 25.262, lng: 51.555 },
    radius: 2.5 
  }
};

/**
 * Determine which zone a location belongs to
 */
export function getZone(lat, lng) {
  let closestZone = null;
  let minDistance = Infinity;
  
  for (const [zoneId, zone] of Object.entries(DOHA_ZONES)) {
    const dist = calculateDistance(lat, lng, zone.center.lat, zone.center.lng);
    if (dist < zone.radius && dist < minDistance) {
      minDistance = dist;
      closestZone = zoneId;
    }
  }
  
  return closestZone || 'other';
}

/**
 * Cluster orders by geographic zone and time window
 */
export function clusterOrders(orders, timeWindowMinutes = 10) {
  const clusters = {};
  
  for (const order of orders) {
    const pickupZone = getZone(order.pickup_lat, order.pickup_lng);
    const orderTime = parseTime(order.created_time);
    const timeWindow = Math.floor(orderTime / timeWindowMinutes);
    
    const clusterKey = `${pickupZone}-${timeWindow}`;
    
    if (!clusters[clusterKey]) {
      clusters[clusterKey] = {
        zone: pickupZone,
        zoneName: DOHA_ZONES[pickupZone]?.name || 'Other Area',
        timeWindow,
        timeWindowStart: minutesToTime(timeWindow * timeWindowMinutes),
        orders: []
      };
    }
    
    clusters[clusterKey].orders.push({
      ...order,
      zone: pickupZone
    });
  }
  
  return clusters;
}

/**
 * Find best courier for a batch of orders
 */
export function findBestCourier(batch, couriers, assignedCouriers = new Set()) {
  const batchOrders = batch.orders;
  if (batchOrders.length === 0) return null;
  
  // Calculate centroid of pickup locations
  const centroid = {
    lat: batchOrders.reduce((sum, o) => sum + o.pickup_lat, 0) / batchOrders.length,
    lng: batchOrders.reduce((sum, o) => sum + o.pickup_lng, 0) / batchOrders.length
  };
  
  // Get earliest order time
  const earliestOrderTime = Math.min(...batchOrders.map(o => parseTime(o.created_time)));
  
  let bestCourier = null;
  let bestScore = Infinity;
  
  for (const courier of couriers) {
    // Skip already assigned couriers
    if (assignedCouriers.has(courier.courier_id)) continue;
    
    // Check capacity
    if (courier.bundle_capacity < batchOrders.length) continue;
    
    // Check availability time
    const courierAvailableTime = parseTime(courier.available_from);
    if (courierAvailableTime > earliestOrderTime + 15) continue; // Max 15 min wait
    
    // Calculate distance score
    const distance = calculateDistance(
      courier.courier_lat, 
      courier.courier_lng, 
      centroid.lat, 
      centroid.lng
    );
    
    // Calculate time penalty (prefer couriers available sooner)
    const timePenalty = Math.max(0, courierAvailableTime - earliestOrderTime) * 0.1;
    
    // Vehicle bonus (cars for larger batches, bikes for small)
    let vehicleBonus = 0;
    if (batchOrders.length >= 3 && courier.vehicle_type === 'car') {
      vehicleBonus = -0.5; // Prefer cars for larger batches
    } else if (batchOrders.length <= 2 && courier.vehicle_type === 'bike') {
      vehicleBonus = -0.3; // Prefer bikes for small batches (eco-friendly)
    }
    
    const score = distance + timePenalty + vehicleBonus;
    
    if (score < bestScore) {
      bestScore = score;
      bestCourier = {
        ...courier,
        distanceToPickup: distance,
        score
      };
    }
  }
  
  return bestCourier;
}

/**
 * Optimize route for multi-pickup, multi-drop using nearest neighbor heuristic
 */
export function optimizeRoute(orders, courierLocation) {
  if (orders.length === 0) return { pickupSequence: [], dropSequence: [], totalDistance: 0 };
  
  // Phase 1: Optimize pickup sequence
  const pickupSequence = [];
  const remainingPickups = [...orders];
  let currentLocation = { lat: courierLocation.lat, lng: courierLocation.lng };
  let totalDistance = 0;
  
  while (remainingPickups.length > 0) {
    let nearestIdx = 0;
    let nearestDist = Infinity;
    
    for (let i = 0; i < remainingPickups.length; i++) {
      const dist = calculateDistance(
        currentLocation.lat, currentLocation.lng,
        remainingPickups[i].pickup_lat, remainingPickups[i].pickup_lng
      );
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
    }
    
    const nearest = remainingPickups.splice(nearestIdx, 1)[0];
    pickupSequence.push(nearest);
    totalDistance += nearestDist;
    currentLocation = { lat: nearest.pickup_lat, lng: nearest.pickup_lng };
  }
  
  // Phase 2: Optimize drop sequence (starting from last pickup location)
  const dropSequence = [];
  const remainingDrops = [...pickupSequence];
  
  while (remainingDrops.length > 0) {
    let nearestIdx = 0;
    let nearestDist = Infinity;
    
    for (let i = 0; i < remainingDrops.length; i++) {
      const dist = calculateDistance(
        currentLocation.lat, currentLocation.lng,
        remainingDrops[i].dropoff_lat, remainingDrops[i].dropoff_lng
      );
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
    }
    
    const nearest = remainingDrops.splice(nearestIdx, 1)[0];
    dropSequence.push(nearest);
    totalDistance += nearestDist;
    currentLocation = { lat: nearest.dropoff_lat, lng: nearest.dropoff_lng };
  }
  
  return { pickupSequence, dropSequence, totalDistance };
}

/**
 * Calculate estimated delivery times for each order in a batch
 */
export function calculateETAs(route, courier, avgSpeedKmH = 30) {
  const etas = {};
  let currentTime = parseTime(courier.available_from);
  let currentLocation = { lat: courier.courier_lat, lng: courier.courier_lng };
  
  // Time to reach each pickup (assume 3 min per pickup for handling)
  for (const order of route.pickupSequence) {
    const dist = calculateDistance(
      currentLocation.lat, currentLocation.lng,
      order.pickup_lat, order.pickup_lng
    );
    const travelTime = (dist / avgSpeedKmH) * 60; // Convert to minutes
    currentTime += travelTime + 3; // 3 min pickup time
    currentLocation = { lat: order.pickup_lat, lng: order.pickup_lng };
  }
  
  // Time to reach each dropoff (assume 2 min per dropoff)
  for (let i = 0; i < route.dropSequence.length; i++) {
    const order = route.dropSequence[i];
    const dist = calculateDistance(
      currentLocation.lat, currentLocation.lng,
      order.dropoff_lat, order.dropoff_lng
    );
    const travelTime = (dist / avgSpeedKmH) * 60;
    currentTime += travelTime + 2; // 2 min dropoff time
    
    const orderCreateTime = parseTime(order.created_time);
    const deliveryTime = Math.round(currentTime - orderCreateTime);
    
    etas[order.order_id] = {
      estimatedDeliveryTime: deliveryTime,
      estimatedArrival: minutesToTime(Math.round(currentTime)),
      dropPosition: i + 1,
      totalStops: route.dropSequence.length
    };
    
    currentLocation = { lat: order.dropoff_lat, lng: order.dropoff_lng };
  }
  
  return etas;
}

/**
 * Main dispatch function - creates optimized delivery batches
 */
export function createOptimizedDispatch(orders, couriers) {
  const startTime = Date.now();
  
  // Step 1: Cluster orders by zone and time
  const clusters = clusterOrders(orders, 10);
  
  // Step 2: Create batches with assigned couriers
  const batches = [];
  const assignedCouriers = new Set();
  const assignedOrders = new Set();
  
  // Sort clusters by order count (prioritize larger clusters)
  const sortedClusters = Object.values(clusters).sort(
    (a, b) => b.orders.length - a.orders.length
  );
  
  for (const cluster of sortedClusters) {
    // Skip if all orders in cluster are already assigned
    const unassignedOrders = cluster.orders.filter(o => !assignedOrders.has(o.order_id));
    if (unassignedOrders.length === 0) continue;
    
    // Split into sub-batches if too many orders for any courier
    const maxCapacity = Math.max(...couriers.map(c => c.bundle_capacity));
    const subBatches = [];
    
    for (let i = 0; i < unassignedOrders.length; i += maxCapacity) {
      subBatches.push({
        ...cluster,
        orders: unassignedOrders.slice(i, i + maxCapacity)
      });
    }
    
    for (const subBatch of subBatches) {
      const courier = findBestCourier(subBatch, couriers, assignedCouriers);
      
      if (courier) {
        const route = optimizeRoute(subBatch.orders, {
          lat: courier.courier_lat,
          lng: courier.courier_lng
        });
        
        const etas = calculateETAs(route, courier);
        
        const batch = {
          batchId: `BATCH-${batches.length + 1}`,
          zone: subBatch.zone,
          zoneName: subBatch.zoneName,
          courier: {
            id: courier.courier_id,
            vehicleType: courier.vehicle_type,
            capacity: courier.bundle_capacity,
            startLocation: {
              lat: courier.courier_lat,
              lng: courier.courier_lng
            }
          },
          orders: subBatch.orders.map(o => ({
            ...o,
            eta: etas[o.order_id]
          })),
          route,
          stats: {
            orderCount: subBatch.orders.length,
            totalDistance: route.totalDistance.toFixed(2),
            avgDeliveryTime: Object.values(etas).reduce((sum, e) => sum + e.estimatedDeliveryTime, 0) / Object.keys(etas).length
          }
        };
        
        batches.push(batch);
        assignedCouriers.add(courier.courier_id);
        subBatch.orders.forEach(o => assignedOrders.add(o.order_id));
      }
    }
  }
  
  // Handle unassigned orders (assign individually if no batch possible)
  const unassignedOrders = orders.filter(o => !assignedOrders.has(o.order_id));
  for (const order of unassignedOrders) {
    const singleBatch = { orders: [order], zone: getZone(order.pickup_lat, order.pickup_lng) };
    const courier = findBestCourier(singleBatch, couriers, assignedCouriers);
    
    if (courier) {
      const route = optimizeRoute([order], {
        lat: courier.courier_lat,
        lng: courier.courier_lng
      });
      const etas = calculateETAs(route, courier);
      
      batches.push({
        batchId: `BATCH-${batches.length + 1}`,
        zone: singleBatch.zone,
        zoneName: DOHA_ZONES[singleBatch.zone]?.name || 'Other',
        courier: {
          id: courier.courier_id,
          vehicleType: courier.vehicle_type,
          capacity: courier.bundle_capacity,
          startLocation: {
            lat: courier.courier_lat,
            lng: courier.courier_lng
          }
        },
        orders: [{
          ...order,
          eta: etas[order.order_id]
        }],
        route,
        stats: {
          orderCount: 1,
          totalDistance: route.totalDistance.toFixed(2),
          avgDeliveryTime: etas[order.order_id]?.estimatedDeliveryTime || order.estimated_delivery_time_min
        }
      });
      
      assignedCouriers.add(courier.courier_id);
      assignedOrders.add(order.order_id);
    }
  }
  
  const processingTime = Date.now() - startTime;
  
  return {
    batches,
    summary: {
      totalOrders: orders.length,
      assignedOrders: assignedOrders.size,
      unassignedOrders: orders.length - assignedOrders.size,
      totalBatches: batches.length,
      couriersUsed: assignedCouriers.size,
      processingTimeMs: processingTime
    }
  };
}

/**
 * Calculate baseline metrics (naive 1:1 assignment)
 */
export function calculateBaselineMetrics(orders, couriers) {
  let totalDistance = 0;
  let totalDeliveryTime = 0;
  let assignedCount = 0;
  
  const usedCouriers = new Set();
  
  for (const order of orders) {
    // Find nearest available courier
    let nearestCourier = null;
    let nearestDist = Infinity;
    
    for (const courier of couriers) {
      if (usedCouriers.has(courier.courier_id)) continue;
      
      const dist = calculateDistance(
        courier.courier_lat, courier.courier_lng,
        order.pickup_lat, order.pickup_lng
      );
      
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestCourier = courier;
      }
    }
    
    if (nearestCourier) {
      usedCouriers.add(nearestCourier.courier_id);
      
      // Calculate total trip distance
      const pickupDist = nearestDist;
      const deliveryDist = calculateDistance(
        order.pickup_lat, order.pickup_lng,
        order.dropoff_lat, order.dropoff_lng
      );
      
      totalDistance += pickupDist + deliveryDist;
      totalDeliveryTime += order.estimated_delivery_time_min;
      assignedCount++;
    }
  }
  
  return {
    strategy: 'Baseline (1 courier per order)',
    totalOrders: orders.length,
    assignedOrders: assignedCount,
    totalTrips: assignedCount,
    totalDistanceKm: totalDistance.toFixed(2),
    avgDeliveryTimeMin: (totalDeliveryTime / assignedCount).toFixed(1),
    couriersUsed: usedCouriers.size,
    ordersPerCourier: (assignedCount / usedCouriers.size).toFixed(2)
  };
}

/**
 * Calculate optimized metrics from dispatch result
 */
export function calculateOptimizedMetrics(dispatchResult) {
  const { batches, summary } = dispatchResult;
  
  let totalDistance = 0;
  let totalDeliveryTime = 0;
  let maxDeliveryTime = 0;
  let ordersDelivered = 0;
  
  for (const batch of batches) {
    totalDistance += parseFloat(batch.stats.totalDistance);
    
    for (const order of batch.orders) {
      if (order.eta) {
        totalDeliveryTime += order.eta.estimatedDeliveryTime;
        maxDeliveryTime = Math.max(maxDeliveryTime, order.eta.estimatedDeliveryTime);
        ordersDelivered++;
      }
    }
  }
  
  return {
    strategy: 'Optimized (Smart Batching)',
    totalOrders: summary.totalOrders,
    assignedOrders: summary.assignedOrders,
    totalBatches: summary.totalBatches,
    totalDistanceKm: totalDistance.toFixed(2),
    avgDeliveryTimeMin: (totalDeliveryTime / ordersDelivered).toFixed(1),
    maxDeliveryTimeMin: maxDeliveryTime,
    couriersUsed: summary.couriersUsed,
    ordersPerCourier: (summary.assignedOrders / summary.couriersUsed).toFixed(2),
    avgOrdersPerBatch: (summary.assignedOrders / summary.totalBatches).toFixed(2)
  };
}

/**
 * Compare baseline vs optimized and calculate improvements
 */
export function compareMetrics(baseline, optimized) {
  const distanceReduction = ((parseFloat(baseline.totalDistanceKm) - parseFloat(optimized.totalDistanceKm)) / parseFloat(baseline.totalDistanceKm) * 100).toFixed(1);
  const timeImprovement = ((parseFloat(baseline.avgDeliveryTimeMin) - parseFloat(optimized.avgDeliveryTimeMin)) / parseFloat(baseline.avgDeliveryTimeMin) * 100).toFixed(1);
  const tripReduction = ((baseline.totalTrips - optimized.totalBatches) / baseline.totalTrips * 100).toFixed(1);
  const courierEfficiency = ((parseFloat(optimized.ordersPerCourier) - parseFloat(baseline.ordersPerCourier)) / parseFloat(baseline.ordersPerCourier) * 100).toFixed(1);
  
  // Estimate cost savings (assuming 2 QR per km for fuel + wear)
  const distanceSaved = parseFloat(baseline.totalDistanceKm) - parseFloat(optimized.totalDistanceKm);
  const costSavedQR = (distanceSaved * 2).toFixed(0);
  const costPerOrderReduction = (costSavedQR / optimized.assignedOrders).toFixed(2);
  
  // CO2 savings (avg 120g CO2 per km for mixed fleet)
  const co2SavedKg = (distanceSaved * 0.12).toFixed(2);
  
  return {
    baseline,
    optimized,
    improvements: {
      distanceReduction: `${distanceReduction}%`,
      timeImprovement: `${timeImprovement}%`,
      tripReduction: `${tripReduction}%`,
      courierEfficiencyGain: `${courierEfficiency}%`,
      costSavedQR,
      costPerOrderReduction: `${costPerOrderReduction} QR`,
      co2SavedKg: `${co2SavedKg} kg`
    }
  };
}
