/**
 * Data Loader for Hackathon CSV Datasets
 * Loads and parses orders and couriers data
 */

import { readFileSync } from 'fs';
import path from 'path';

/**
 * Parse CSV string into array of objects
 */
function parseCSV(csvString) {
  const lines = csvString.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  
  return lines.slice(1).filter(line => line.trim()).map(line => {
    const values = line.split(',').map(v => v.trim());
    const obj = {};
    
    headers.forEach((header, idx) => {
      let value = values[idx];
      
      // Convert numeric fields
      if (['pickup_lat', 'pickup_lng', 'dropoff_lat', 'dropoff_lng', 
           'courier_lat', 'courier_lng', 'estimated_delivery_time_min',
           'bundle_capacity'].includes(header)) {
        value = parseFloat(value);
      }
      
      obj[header] = value;
    });
    
    return obj;
  });
}

/**
 * Load orders from CSV file
 */
export function loadOrders(filePath = null) {
  const defaultPath = path.join(process.cwd(), '..', 'test', 'doha_test_orders_50.csv');
  const actualPath = filePath || defaultPath;
  
  // Try multiple paths
  const pathsToTry = [
    actualPath,
    path.join(process.cwd(), 'test', 'doha_test_orders_50.csv'),
    path.join(process.cwd(), 'doha_test_orders_50.csv'),
    path.join(process.cwd(), '..', 'doha_test_orders_50.csv')
  ];
  
  for (const p of pathsToTry) {
    try {
      const csvContent = readFileSync(p, 'utf-8');
      const orders = parseCSV(csvContent);
      console.log(`✅ Loaded ${orders.length} orders from ${p}`);
      return orders;
    } catch (e) {
      // Try next path
    }
  }
  
  // Return sample data if file not found
  console.log('⚠️ CSV file not found, using embedded sample data');
  return getSampleOrders();
}

/**
 * Load couriers from CSV file
 */
export function loadCouriers(filePath = null) {
  const defaultPath = path.join(process.cwd(), '..', 'test', 'doha_couriers_50.csv');
  const actualPath = filePath || defaultPath;
  
  const pathsToTry = [
    actualPath,
    path.join(process.cwd(), 'test', 'doha_couriers_50.csv'),
    path.join(process.cwd(), 'doha_couriers_50.csv'),
    path.join(process.cwd(), '..', 'doha_couriers_50.csv')
  ];
  
  for (const p of pathsToTry) {
    try {
      const csvContent = readFileSync(p, 'utf-8');
      const couriers = parseCSV(csvContent);
      console.log(`✅ Loaded ${couriers.length} couriers from ${p}`);
      return couriers;
    } catch (e) {
      // Try next path
    }
  }
  
  console.log('⚠️ CSV file not found, using embedded sample data');
  return getSampleCouriers();
}

/**
 * Sample orders data (embedded for reliability)
 */
function getSampleOrders() {
  return [
    { order_id: 'DOH-0001', created_time: '19:00:35', pickup_restaurant: 'Al Sadd Grill', pickup_lat: 25.2859, pickup_lng: 51.4965, dropoff_area: 'Al Sadd Residences', dropoff_lat: 25.2841, dropoff_lng: 51.5001, estimated_delivery_time_min: 18 },
    { order_id: 'DOH-0002', created_time: '19:01:10', pickup_restaurant: 'Msheireb Kitchen', pickup_lat: 25.2867, pickup_lng: 51.5332, dropoff_area: 'Al Sadd Apartments', dropoff_lat: 25.2829, dropoff_lng: 51.4977, estimated_delivery_time_min: 24 },
    { order_id: 'DOH-0003', created_time: '19:01:55', pickup_restaurant: 'Al Sadd Biryani House', pickup_lat: 25.2884, pickup_lng: 51.4951, dropoff_area: 'Al Sadd Villas', dropoff_lat: 25.2862, dropoff_lng: 51.5012, estimated_delivery_time_min: 19 },
    { order_id: 'DOH-0004', created_time: '19:02:40', pickup_restaurant: 'The Noodle Spot Al Sadd', pickup_lat: 25.2836, pickup_lng: 51.497, dropoff_area: 'Bin Mahmoud Homes', dropoff_lat: 25.2892, dropoff_lng: 51.508, estimated_delivery_time_min: 22 },
    { order_id: 'DOH-0005', created_time: '19:03:15', pickup_restaurant: 'Al Sadd Shawarma Corner', pickup_lat: 25.2847, pickup_lng: 51.4949, dropoff_area: 'Bin Mahmoud Flats', dropoff_lat: 25.291, dropoff_lng: 51.5071, estimated_delivery_time_min: 23 },
    { order_id: 'DOH-0006', created_time: '19:03:55', pickup_restaurant: 'Pizza Hub Al Sadd', pickup_lat: 25.2875, pickup_lng: 51.4988, dropoff_area: 'New Al Sadd Residence', dropoff_lat: 25.2808, dropoff_lng: 51.503, estimated_delivery_time_min: 20 },
    { order_id: 'DOH-0007', created_time: '19:04:30', pickup_restaurant: 'Al Sadd Sushi Bar', pickup_lat: 25.2852, pickup_lng: 51.5003, dropoff_area: 'Al Sadd Compound', dropoff_lat: 25.283, dropoff_lng: 51.5042, estimated_delivery_time_min: 19 },
    { order_id: 'DOH-0008', created_time: '19:05:05', pickup_restaurant: 'West Bay Burger', pickup_lat: 25.3295, pickup_lng: 51.5298, dropoff_area: 'West Bay Towers Residence', dropoff_lat: 25.3311, dropoff_lng: 51.5325, estimated_delivery_time_min: 17 },
    { order_id: 'DOH-0009', created_time: '19:05:40', pickup_restaurant: 'The Marina Pasta', pickup_lat: 25.3304, pickup_lng: 51.5352, dropoff_area: 'Onaiza Apartments', dropoff_lat: 25.334, dropoff_lng: 51.5301, estimated_delivery_time_min: 20 },
    { order_id: 'DOH-0010', created_time: '19:06:15', pickup_restaurant: 'Doha Steak House', pickup_lat: 25.3278, pickup_lng: 51.5315, dropoff_area: 'Onaiza Villas', dropoff_lat: 25.3352, dropoff_lng: 51.533, estimated_delivery_time_min: 21 },
    { order_id: 'DOH-0011', created_time: '19:06:50', pickup_restaurant: 'West Bay Sushi', pickup_lat: 25.3322, pickup_lng: 51.5289, dropoff_area: 'West Bay Residences', dropoff_lat: 25.3289, dropoff_lng: 51.5362, estimated_delivery_time_min: 19 },
    { order_id: 'DOH-0012', created_time: '19:07:25', pickup_restaurant: 'Corniche Grill', pickup_lat: 25.3239, pickup_lng: 51.5376, dropoff_area: 'Dafna Residential', dropoff_lat: 25.3261, dropoff_lng: 51.541, estimated_delivery_time_min: 18 },
    { order_id: 'DOH-0013', created_time: '19:08:00', pickup_restaurant: 'City Center Bites', pickup_lat: 25.3328, pickup_lng: 51.5271, dropoff_area: 'Dafna Flats', dropoff_lat: 25.3299, dropoff_lng: 51.545, estimated_delivery_time_min: 22 },
    { order_id: 'DOH-0014', created_time: '19:08:35', pickup_restaurant: 'West Bay Tandoor', pickup_lat: 25.3345, pickup_lng: 51.5292, dropoff_area: 'Al Qassar Homes', dropoff_lat: 25.3382, dropoff_lng: 51.5422, estimated_delivery_time_min: 23 },
    { order_id: 'DOH-0015', created_time: '19:09:10', pickup_restaurant: 'The Pearl Café', pickup_lat: 25.3664, pickup_lng: 51.5488, dropoff_area: 'The Pearl Porto Arabia Residence', dropoff_lat: 25.3679, dropoff_lng: 51.5509, estimated_delivery_time_min: 16 },
    { order_id: 'DOH-0016', created_time: '19:09:45', pickup_restaurant: 'Porto Arabia Grill', pickup_lat: 25.3691, pickup_lng: 51.5502, dropoff_area: 'The Pearl Tower Apartments', dropoff_lat: 25.3658, dropoff_lng: 51.5465, estimated_delivery_time_min: 18 },
    { order_id: 'DOH-0017', created_time: '19:10:20', pickup_restaurant: 'The Pearl Pizza Lab', pickup_lat: 25.3647, pickup_lng: 51.5514, dropoff_area: 'The Pearl Townhouses', dropoff_lat: 25.3636, dropoff_lng: 51.5481, estimated_delivery_time_min: 17 },
    { order_id: 'DOH-0018', created_time: '19:10:55', pickup_restaurant: 'Medina Central Bites', pickup_lat: 25.3605, pickup_lng: 51.546, dropoff_area: 'Qanat Quartier Homes', dropoff_lat: 25.3587, dropoff_lng: 51.5505, estimated_delivery_time_min: 19 },
    { order_id: 'DOH-0019', created_time: '19:11:30', pickup_restaurant: 'The Pearl Shawarma', pickup_lat: 25.3622, pickup_lng: 51.5478, dropoff_area: 'Qanat Quartier Apartments', dropoff_lat: 25.3578, dropoff_lng: 51.552, estimated_delivery_time_min: 20 },
    { order_id: 'DOH-0020', created_time: '19:12:05', pickup_restaurant: 'Sea View Sushi Pearl', pickup_lat: 25.3685, pickup_lng: 51.547, dropoff_area: 'The Pearl Residences', dropoff_lat: 25.3701, dropoff_lng: 51.5518, estimated_delivery_time_min: 18 },
    { order_id: 'DOH-0021', created_time: '19:12:40', pickup_restaurant: 'Porto Arabia Seafood', pickup_lat: 25.37, pickup_lng: 51.5491, dropoff_area: 'The Pearl Compound', dropoff_lat: 25.3611, dropoff_lng: 51.553, estimated_delivery_time_min: 21 },
    { order_id: 'DOH-0022', created_time: '19:13:15', pickup_restaurant: 'Msheireb Street Eats', pickup_lat: 25.2853, pickup_lng: 51.5338, dropoff_area: 'Msheireb Downtown Apartments', dropoff_lat: 25.2841, dropoff_lng: 51.5349, estimated_delivery_time_min: 15 },
    { order_id: 'DOH-0023', created_time: '19:13:50', pickup_restaurant: 'Souq Waqif Grill', pickup_lat: 25.2866, pickup_lng: 51.5334, dropoff_area: 'Old Doha Residences', dropoff_lat: 25.2881, dropoff_lng: 51.5365, estimated_delivery_time_min: 17 },
    { order_id: 'DOH-0024', created_time: '19:14:25', pickup_restaurant: 'Heritage Biryani House', pickup_lat: 25.289, pickup_lng: 51.533, dropoff_area: 'Al Jasra Homes', dropoff_lat: 25.2905, dropoff_lng: 51.5354, estimated_delivery_time_min: 16 },
    { order_id: 'DOH-0025', created_time: '19:15:00', pickup_restaurant: 'Doha Downtown Sushi', pickup_lat: 25.2837, pickup_lng: 51.5319, dropoff_area: 'Musherib Residences', dropoff_lat: 25.2825, dropoff_lng: 51.536, estimated_delivery_time_min: 18 },
    { order_id: 'DOH-0026', created_time: '19:15:35', pickup_restaurant: 'Souq Snacks Corner', pickup_lat: 25.2878, pickup_lng: 51.535, dropoff_area: 'Al Najada Flats', dropoff_lat: 25.2894, dropoff_lng: 51.5377, estimated_delivery_time_min: 17 },
    { order_id: 'DOH-0027', created_time: '19:16:10', pickup_restaurant: 'Msheireb Pasta House', pickup_lat: 25.2849, pickup_lng: 51.5323, dropoff_area: 'Doha Center Apartments', dropoff_lat: 25.286, dropoff_lng: 51.538, estimated_delivery_time_min: 19 },
    { order_id: 'DOH-0028', created_time: '19:16:45', pickup_restaurant: 'The Corniche Kitchen', pickup_lat: 25.2935, pickup_lng: 51.5382, dropoff_area: 'Al Rufaa Residence', dropoff_lat: 25.2922, dropoff_lng: 51.5409, estimated_delivery_time_min: 18 },
    { order_id: 'DOH-0029', created_time: '19:17:20', pickup_restaurant: 'Villaggio Food Court Hub', pickup_lat: 25.2611, pickup_lng: 51.4436, dropoff_area: 'Al Waab Residences', dropoff_lat: 25.2635, dropoff_lng: 51.4512, estimated_delivery_time_min: 22 },
    { order_id: 'DOH-0030', created_time: '19:17:55', pickup_restaurant: 'Al Waab Shawarma', pickup_lat: 25.264, pickup_lng: 51.451, dropoff_area: 'Al Waab Villas', dropoff_lat: 25.2662, dropoff_lng: 51.4555, estimated_delivery_time_min: 21 },
    { order_id: 'DOH-0031', created_time: '19:18:30', pickup_restaurant: 'Al Waab Grill House', pickup_lat: 25.2588, pickup_lng: 51.4525, dropoff_area: 'Al Aziziya Homes', dropoff_lat: 25.2567, dropoff_lng: 51.4582, estimated_delivery_time_min: 23 },
    { order_id: 'DOH-0032', created_time: '19:19:05', pickup_restaurant: 'Doha Sports City Bites', pickup_lat: 25.2595, pickup_lng: 51.4378, dropoff_area: 'Al Aziziya Apartments', dropoff_lat: 25.2549, dropoff_lng: 51.4615, estimated_delivery_time_min: 25 },
    { order_id: 'DOH-0033', created_time: '19:19:40', pickup_restaurant: 'Al Waab Pizza Point', pickup_lat: 25.2624, pickup_lng: 51.4492, dropoff_area: 'New Al Waab Residence', dropoff_lat: 25.2681, dropoff_lng: 51.4486, estimated_delivery_time_min: 20 },
    { order_id: 'DOH-0034', created_time: '19:20:15', pickup_restaurant: 'Aziziya Tandoor', pickup_lat: 25.2576, pickup_lng: 51.4567, dropoff_area: 'Al Waab Compound', dropoff_lat: 25.2646, dropoff_lng: 51.4601, estimated_delivery_time_min: 24 },
    { order_id: 'DOH-0035', created_time: '19:20:50', pickup_restaurant: 'Al Waab Sushi Spot', pickup_lat: 25.2659, pickup_lng: 51.4471, dropoff_area: 'Al Waab Flats', dropoff_lat: 25.2702, dropoff_lng: 51.454, estimated_delivery_time_min: 22 },
    { order_id: 'DOH-0036', created_time: '19:21:25', pickup_restaurant: 'Lusail Marina Grill', pickup_lat: 25.4202, pickup_lng: 51.5287, dropoff_area: 'Lusail Marina Residences', dropoff_lat: 25.4215, dropoff_lng: 51.531, estimated_delivery_time_min: 17 },
    { order_id: 'DOH-0037', created_time: '19:22:00', pickup_restaurant: 'Lusail Pasta House', pickup_lat: 25.4189, pickup_lng: 51.5316, dropoff_area: 'Waterfront Apartments Lusail', dropoff_lat: 25.417, dropoff_lng: 51.5339, estimated_delivery_time_min: 18 },
    { order_id: 'DOH-0038', created_time: '19:22:35', pickup_restaurant: 'Lusail Burger Spot', pickup_lat: 25.4168, pickup_lng: 51.5269, dropoff_area: 'Fox Hills Residences', dropoff_lat: 25.4108, dropoff_lng: 51.5205, estimated_delivery_time_min: 22 },
    { order_id: 'DOH-0039', created_time: '19:23:10', pickup_restaurant: 'Lusail Sushi Bar', pickup_lat: 25.422, pickup_lng: 51.5295, dropoff_area: 'Fox Hills Apartments', dropoff_lat: 25.4094, dropoff_lng: 51.524, estimated_delivery_time_min: 21 },
    { order_id: 'DOH-0040', created_time: '19:23:45', pickup_restaurant: 'Lusail Shawarma Corner', pickup_lat: 25.4198, pickup_lng: 51.5274, dropoff_area: 'North Lusail Homes', dropoff_lat: 25.4255, dropoff_lng: 51.5258, estimated_delivery_time_min: 20 },
    { order_id: 'DOH-0041', created_time: '19:24:20', pickup_restaurant: 'Marina Coffee & Bites', pickup_lat: 25.421, pickup_lng: 51.5332, dropoff_area: 'Lusail Tower Apartments', dropoff_lat: 25.4147, dropoff_lng: 51.529, estimated_delivery_time_min: 19 },
    { order_id: 'DOH-0042', created_time: '19:24:55', pickup_restaurant: 'Lusail Seafood House', pickup_lat: 25.4179, pickup_lng: 51.5299, dropoff_area: 'Lusail Residence District', dropoff_lat: 25.4125, dropoff_lng: 51.5322, estimated_delivery_time_min: 19 },
    { order_id: 'DOH-0043', created_time: '19:25:30', pickup_restaurant: 'Airport Road Bites', pickup_lat: 25.2583, pickup_lng: 51.5559, dropoff_area: 'Al Hilal Residences', dropoff_lat: 25.2631, dropoff_lng: 51.5525, estimated_delivery_time_min: 18 },
    { order_id: 'DOH-0044', created_time: '19:26:05', pickup_restaurant: 'D Ring Road Grill', pickup_lat: 25.2647, pickup_lng: 51.5502, dropoff_area: 'Najma Apartments', dropoff_lat: 25.2683, dropoff_lng: 51.5482, estimated_delivery_time_min: 17 },
    { order_id: 'DOH-0045', created_time: '19:26:40', pickup_restaurant: 'Najma Shawarma Corner', pickup_lat: 25.2668, pickup_lng: 51.5463, dropoff_area: 'Najma Homes', dropoff_lat: 25.271, dropoff_lng: 51.5515, estimated_delivery_time_min: 20 },
    { order_id: 'DOH-0046', created_time: '19:27:15', pickup_restaurant: 'Old Airport Sushi Spot', pickup_lat: 25.2538, pickup_lng: 51.5661, dropoff_area: 'Old Airport Residence', dropoff_lat: 25.2577, dropoff_lng: 51.5702, estimated_delivery_time_min: 22 },
    { order_id: 'DOH-0047', created_time: '19:27:50', pickup_restaurant: 'Al Hilal Pizza Lab', pickup_lat: 25.262, pickup_lng: 51.552, dropoff_area: 'Al Hilal Flats', dropoff_lat: 25.266, dropoff_lng: 51.5572, estimated_delivery_time_min: 19 },
    { order_id: 'DOH-0048', created_time: '19:28:25', pickup_restaurant: 'Doha Diner Airport Rd', pickup_lat: 25.2569, pickup_lng: 51.5605, dropoff_area: 'Doha Airport Road Homes', dropoff_lat: 25.2603, dropoff_lng: 51.5655, estimated_delivery_time_min: 21 },
    { order_id: 'DOH-0049', created_time: '19:29:00', pickup_restaurant: 'Najma Biryani House', pickup_lat: 25.2692, pickup_lng: 51.5476, dropoff_area: 'Al Thumama Residence', dropoff_lat: 25.2455, dropoff_lng: 51.5652, estimated_delivery_time_min: 26 },
    { order_id: 'DOH-0050', created_time: '19:29:35', pickup_restaurant: 'Al Hilal Tandoor', pickup_lat: 25.2641, pickup_lng: 51.5541, dropoff_area: 'Al Matar Qadeem Homes', dropoff_lat: 25.2524, dropoff_lng: 51.5746, estimated_delivery_time_min: 27 }
  ];
}

/**
 * Sample couriers data (embedded for reliability)
 */
function getSampleCouriers() {
  return [
    { courier_id: 'CR-DOH-0001', available_from: '19:04:41', starting_area_hint: 'Al Sadd / Bin Mahmoud', courier_lat: 25.289289, courier_lng: 51.491, vehicle_type: 'bike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0002', available_from: '19:09:18', starting_area_hint: 'Al Sadd / Bin Mahmoud', courier_lat: 25.279291, courier_lng: 51.49255, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0003', available_from: '19:03:43', starting_area_hint: 'Al Sadd / Bin Mahmoud', courier_lat: 25.284938, courier_lng: 51.491096, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0004', available_from: '19:09:18', starting_area_hint: 'Al Sadd / Bin Mahmoud', courier_lat: 25.28854, courier_lng: 51.501725, vehicle_type: 'car', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0005', available_from: '19:00:06', starting_area_hint: 'Al Sadd / Bin Mahmoud', courier_lat: 25.285484, courier_lng: 51.496064, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0006', available_from: '19:03:40', starting_area_hint: 'Al Sadd / Bin Mahmoud', courier_lat: 25.284952, courier_lng: 51.496057, vehicle_type: 'car', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0007', available_from: '19:05:52', starting_area_hint: 'Al Sadd / Bin Mahmoud', courier_lat: 25.278355, courier_lng: 51.492434, vehicle_type: 'motorbike', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0008', available_from: '19:09:09', starting_area_hint: 'Al Sadd / Bin Mahmoud', courier_lat: 25.292643, courier_lng: 51.505095, vehicle_type: 'bike', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0009', available_from: '19:06:10', starting_area_hint: 'Msheireb / Souq Waqif', courier_lat: 25.279076, courier_lng: 51.530364, vehicle_type: 'motorbike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0010', available_from: '19:03:53', starting_area_hint: 'Msheireb / Souq Waqif', courier_lat: 25.291591, courier_lng: 51.525416, vehicle_type: 'car', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0011', available_from: '19:06:29', starting_area_hint: 'Msheireb / Souq Waqif', courier_lat: 25.294606, courier_lng: 51.54183, vehicle_type: 'car', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0012', available_from: '19:06:19', starting_area_hint: 'Msheireb / Souq Waqif', courier_lat: 25.290214, courier_lng: 51.531797, vehicle_type: 'car', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0013', available_from: '19:01:13', starting_area_hint: 'Msheireb / Souq Waqif', courier_lat: 25.290904, courier_lng: 51.538536, vehicle_type: 'motorbike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0014', available_from: '19:02:47', starting_area_hint: 'Msheireb / Souq Waqif', courier_lat: 25.280923, courier_lng: 51.539083, vehicle_type: 'car', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0015', available_from: '19:09:30', starting_area_hint: 'Msheireb / Souq Waqif', courier_lat: 25.282899, courier_lng: 51.543008, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0016', available_from: '19:00:57', starting_area_hint: 'West Bay / Dafna', courier_lat: 25.326783, courier_lng: 51.53944, vehicle_type: 'bike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0017', available_from: '19:01:07', starting_area_hint: 'West Bay / Dafna', courier_lat: 25.338321, courier_lng: 51.530628, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0018', available_from: '19:08:31', starting_area_hint: 'West Bay / Dafna', courier_lat: 25.340033, courier_lng: 51.528552, vehicle_type: 'car', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0019', available_from: '19:04:12', starting_area_hint: 'West Bay / Dafna', courier_lat: 25.330012, courier_lng: 51.527357, vehicle_type: 'motorbike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0020', available_from: '19:07:18', starting_area_hint: 'West Bay / Dafna', courier_lat: 25.331935, courier_lng: 51.538928, vehicle_type: 'motorbike', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0021', available_from: '19:02:21', starting_area_hint: 'West Bay / Dafna', courier_lat: 25.327688, courier_lng: 51.544936, vehicle_type: 'motorbike', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0022', available_from: '19:01:52', starting_area_hint: 'West Bay / Dafna', courier_lat: 25.321182, courier_lng: 51.522131, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0023', available_from: '19:01:05', starting_area_hint: 'West Bay / Dafna', courier_lat: 25.32284, courier_lng: 51.537332, vehicle_type: 'car', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0024', available_from: '19:04:17', starting_area_hint: 'The Pearl', courier_lat: 25.367418, courier_lng: 51.549361, vehicle_type: 'motorbike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0025', available_from: '19:09:09', starting_area_hint: 'The Pearl', courier_lat: 25.369106, courier_lng: 51.542291, vehicle_type: 'car', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0026', available_from: '19:02:41', starting_area_hint: 'The Pearl', courier_lat: 25.362304, courier_lng: 51.54587, vehicle_type: 'car', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0027', available_from: '19:04:29', starting_area_hint: 'The Pearl', courier_lat: 25.374576, courier_lng: 51.557517, vehicle_type: 'motorbike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0028', available_from: '19:05:05', starting_area_hint: 'The Pearl', courier_lat: 25.365654, courier_lng: 51.542128, vehicle_type: 'motorbike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0029', available_from: '19:02:45', starting_area_hint: 'The Pearl', courier_lat: 25.367679, courier_lng: 51.543057, vehicle_type: 'motorbike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0030', available_from: '19:08:20', starting_area_hint: 'The Pearl', courier_lat: 25.37387, courier_lng: 51.551979, vehicle_type: 'bike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0031', available_from: '19:05:14', starting_area_hint: 'Al Waab / Aziziya', courier_lat: 25.274015, courier_lng: 51.462604, vehicle_type: 'bike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0032', available_from: '19:01:20', starting_area_hint: 'Al Waab / Aziziya', courier_lat: 25.254744, courier_lng: 51.453886, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0033', available_from: '19:09:05', starting_area_hint: 'Al Waab / Aziziya', courier_lat: 25.261608, courier_lng: 51.439938, vehicle_type: 'bike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0034', available_from: '19:02:49', starting_area_hint: 'Al Waab / Aziziya', courier_lat: 25.266473, courier_lng: 51.464512, vehicle_type: 'car', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0035', available_from: '19:03:36', starting_area_hint: 'Al Waab / Aziziya', courier_lat: 25.272428, courier_lng: 51.449848, vehicle_type: 'motorbike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0036', available_from: '19:06:48', starting_area_hint: 'Al Waab / Aziziya', courier_lat: 25.267316, courier_lng: 51.457963, vehicle_type: 'motorbike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0037', available_from: '19:07:42', starting_area_hint: 'Al Waab / Aziziya', courier_lat: 25.258456, courier_lng: 51.463189, vehicle_type: 'bike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0038', available_from: '19:09:27', starting_area_hint: 'Lusail Marina / Fox Hills', courier_lat: 25.410292, courier_lng: 51.523966, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0039', available_from: '19:01:00', starting_area_hint: 'Lusail Marina / Fox Hills', courier_lat: 25.410166, courier_lng: 51.516488, vehicle_type: 'bike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0040', available_from: '19:01:12', starting_area_hint: 'Lusail Marina / Fox Hills', courier_lat: 25.429352, courier_lng: 51.53857, vehicle_type: 'motorbike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0041', available_from: '19:09:12', starting_area_hint: 'Lusail Marina / Fox Hills', courier_lat: 25.411797, courier_lng: 51.528092, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0042', available_from: '19:08:04', starting_area_hint: 'Lusail Marina / Fox Hills', courier_lat: 25.430194, courier_lng: 51.530489, vehicle_type: 'bike', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0043', available_from: '19:01:39', starting_area_hint: 'Lusail Marina / Fox Hills', courier_lat: 25.42661, courier_lng: 51.519831, vehicle_type: 'motorbike', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0044', available_from: '19:00:55', starting_area_hint: 'Lusail Marina / Fox Hills', courier_lat: 25.41392, courier_lng: 51.526011, vehicle_type: 'motorbike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0045', available_from: '19:06:52', starting_area_hint: 'Najma / Al Hilal / Old Airport', courier_lat: 25.277993, courier_lng: 51.545149, vehicle_type: 'motorbike', bundle_capacity: 3 },
    { courier_id: 'CR-DOH-0046', available_from: '19:03:16', starting_area_hint: 'Najma / Al Hilal / Old Airport', courier_lat: 25.272119, courier_lng: 51.545497, vehicle_type: 'bike', bundle_capacity: 4 },
    { courier_id: 'CR-DOH-0047', available_from: '19:04:45', starting_area_hint: 'Najma / Al Hilal / Old Airport', courier_lat: 25.260856, courier_lng: 51.5555, vehicle_type: 'car', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0048', available_from: '19:09:23', starting_area_hint: 'Najma / Al Hilal / Old Airport', courier_lat: 25.274484, courier_lng: 51.544412, vehicle_type: 'bike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0049', available_from: '19:00:15', starting_area_hint: 'Najma / Al Hilal / Old Airport', courier_lat: 25.267369, courier_lng: 51.559299, vehicle_type: 'bike', bundle_capacity: 2 },
    { courier_id: 'CR-DOH-0050', available_from: '19:03:38', starting_area_hint: 'Najma / Al Hilal / Old Airport', courier_lat: 25.251822, courier_lng: 51.557541, vehicle_type: 'car', bundle_capacity: 2 }
  ];
}

export { getSampleOrders, getSampleCouriers };
