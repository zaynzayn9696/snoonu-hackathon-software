// Real Restaurant & Product Catalog for Snoonu Qatar
// This data is used by the AI to provide accurate menu information

export const RESTAURANTS = [
  {
    id: 'mcdonalds',
    name: "McDonald's",
    cuisine: 'Fast Food',
    rating: 4.2,
    deliveryTime: '15-25 min',
    deliveryFee: 5,
    minOrder: 25,
    image: 'https://images.unsplash.com/photo-1619881589316-ba0f9e9e8a0e?w=400',
    menu: [
      { id: 'mc1', name: 'Big Mac Meal', price: 32, category: 'Burgers', popular: true },
      { id: 'mc2', name: 'McChicken Meal', price: 28, category: 'Burgers' },
      { id: 'mc3', name: 'Quarter Pounder with Cheese Meal', price: 35, category: 'Burgers' },
      { id: 'mc4', name: 'Chicken McNuggets (10pc)', price: 25, category: 'Chicken' },
      { id: 'mc5', name: 'McFlurry Oreo', price: 12, category: 'Desserts' },
      { id: 'mc6', name: 'Large Fries', price: 10, category: 'Sides' },
      { id: 'mc7', name: 'Happy Meal', price: 22, category: 'Kids', popular: true }
    ]
  },
  {
    id: 'kfc',
    name: 'KFC',
    cuisine: 'Fried Chicken',
    rating: 4.3,
    deliveryTime: '20-30 min',
    deliveryFee: 5,
    minOrder: 30,
    image: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=400',
    menu: [
      { id: 'kfc1', name: 'Zinger Box Meal', price: 35, category: 'Meals', popular: true },
      { id: 'kfc2', name: 'Mighty Bucket for One', price: 40, category: 'Meals' },
      { id: 'kfc3', name: '8pc Family Bucket', price: 85, category: 'Family', popular: true },
      { id: 'kfc4', name: 'Twister Wrap', price: 22, category: 'Wraps' },
      { id: 'kfc5', name: 'Coleslaw Large', price: 8, category: 'Sides' },
      { id: 'kfc6', name: 'Hot Wings (6pc)', price: 18, category: 'Chicken' }
    ]
  },
  {
    id: 'pizzahut',
    name: 'Pizza Hut',
    cuisine: 'Pizza',
    rating: 4.1,
    deliveryTime: '25-35 min',
    deliveryFee: 0,
    minOrder: 40,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
    menu: [
      { id: 'ph1', name: 'Super Supreme Large', price: 75, category: 'Pizza', popular: true },
      { id: 'ph2', name: 'Pepperoni Lovers Large', price: 65, category: 'Pizza' },
      { id: 'ph3', name: 'BBQ Chicken Large', price: 70, category: 'Pizza' },
      { id: 'ph4', name: 'Margherita Medium', price: 45, category: 'Pizza' },
      { id: 'ph5', name: 'Garlic Bread', price: 15, category: 'Sides' },
      { id: 'ph6', name: 'Chicken Wings (8pc)', price: 35, category: 'Sides' },
      { id: 'ph7', name: 'Family Deal (2 Large + Sides)', price: 150, category: 'Deals', popular: true }
    ]
  },
  {
    id: 'karahmymes',
    name: 'Karah Mymes',
    cuisine: 'Arabic',
    rating: 4.6,
    deliveryTime: '30-40 min',
    deliveryFee: 8,
    minOrder: 50,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
    menu: [
      { id: 'km1', name: 'Chicken Biryani', price: 45, category: 'Rice', popular: true },
      { id: 'km2', name: 'Lamb Biryani', price: 55, category: 'Rice' },
      { id: 'km3', name: 'Mixed Grill Platter', price: 85, category: 'Grills', popular: true },
      { id: 'km4', name: 'Hummus', price: 15, category: 'Appetizers' },
      { id: 'km5', name: 'Fattoush Salad', price: 18, category: 'Salads' },
      { id: 'km6', name: 'Lemon Mint Juice', price: 12, category: 'Drinks' },
      { id: 'km7', name: 'Family Biryani (Serves 4)', price: 150, category: 'Family', popular: true }
    ]
  },
  {
    id: 'shakeshack',
    name: 'Shake Shack',
    cuisine: 'Burgers',
    rating: 4.5,
    deliveryTime: '25-35 min',
    deliveryFee: 7,
    minOrder: 40,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
    menu: [
      { id: 'ss1', name: 'ShackBurger', price: 38, category: 'Burgers', popular: true },
      { id: 'ss2', name: 'SmokeShack', price: 45, category: 'Burgers' },
      { id: 'ss3', name: 'Chicken Shack', price: 40, category: 'Chicken' },
      { id: 'ss4', name: 'Cheese Fries', price: 22, category: 'Sides' },
      { id: 'ss5', name: 'Chocolate Shake', price: 25, category: 'Shakes', popular: true },
      { id: 'ss6', name: 'Vanilla Shake', price: 25, category: 'Shakes' }
    ]
  },
  {
    id: 'fiveguys',
    name: 'Five Guys',
    cuisine: 'Burgers',
    rating: 4.4,
    deliveryTime: '20-30 min',
    deliveryFee: 6,
    minOrder: 35,
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400',
    menu: [
      { id: 'fg1', name: 'Cheeseburger', price: 45, category: 'Burgers', popular: true },
      { id: 'fg2', name: 'Bacon Cheeseburger', price: 52, category: 'Burgers' },
      { id: 'fg3', name: 'Little Hamburger', price: 32, category: 'Burgers' },
      { id: 'fg4', name: 'Cajun Fries (Regular)', price: 18, category: 'Fries', popular: true },
      { id: 'fg5', name: 'Veggie Sandwich', price: 35, category: 'Vegetarian' },
      { id: 'fg6', name: 'Hot Dog', price: 28, category: 'Hot Dogs' }
    ]
  },
  {
    id: 'starbucks',
    name: 'Starbucks',
    cuisine: 'Coffee',
    rating: 4.3,
    deliveryTime: '15-25 min',
    deliveryFee: 5,
    minOrder: 20,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    menu: [
      { id: 'sb1', name: 'Caramel Frappuccino (Grande)', price: 28, category: 'Cold Drinks', popular: true },
      { id: 'sb2', name: 'Iced Caramel Macchiato (Grande)', price: 26, category: 'Cold Drinks' },
      { id: 'sb3', name: 'Cafe Latte (Grande)', price: 22, category: 'Hot Drinks' },
      { id: 'sb4', name: 'Cappuccino (Grande)', price: 22, category: 'Hot Drinks' },
      { id: 'sb5', name: 'Chocolate Croissant', price: 18, category: 'Pastries' },
      { id: 'sb6', name: 'Chicken & Avocado Wrap', price: 32, category: 'Food', popular: true }
    ]
  },
  {
    id: 'sushiart',
    name: 'Sushi Art',
    cuisine: 'Japanese',
    rating: 4.7,
    deliveryTime: '35-45 min',
    deliveryFee: 10,
    minOrder: 60,
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400',
    menu: [
      { id: 'sa1', name: 'Salmon Sashimi (8pc)', price: 65, category: 'Sashimi', popular: true },
      { id: 'sa2', name: 'California Roll (8pc)', price: 45, category: 'Rolls' },
      { id: 'sa3', name: 'Dragon Roll (8pc)', price: 55, category: 'Rolls', popular: true },
      { id: 'sa4', name: 'Sushi Platter (24pc)', price: 120, category: 'Platters' },
      { id: 'sa5', name: 'Miso Soup', price: 15, category: 'Soups' },
      { id: 'sa6', name: 'Edamame', price: 18, category: 'Appetizers' }
    ]
  }
];

export const GROCERY_ITEMS = [
  { id: 'g1', name: 'Fresh Milk 1L', price: 8, category: 'Dairy', store: 'Carrefour' },
  { id: 'g2', name: 'Eggs (12pc)', price: 15, category: 'Dairy', store: 'Carrefour' },
  { id: 'g3', name: 'Bread Loaf', price: 6, category: 'Bakery', store: 'Carrefour' },
  { id: 'g4', name: 'Chicken Breast 1kg', price: 35, category: 'Meat', store: 'Carrefour' },
  { id: 'g5', name: 'Bananas 1kg', price: 8, category: 'Fruits', store: 'Carrefour' },
  { id: 'g6', name: 'Tomatoes 1kg', price: 10, category: 'Vegetables', store: 'Carrefour' },
  { id: 'g7', name: 'Rice 5kg Basmati', price: 45, category: 'Grains', store: 'Carrefour' },
  { id: 'g8', name: 'Olive Oil 1L', price: 35, category: 'Oils', store: 'Carrefour' },
  { id: 'g9', name: 'Water 12x500ml', price: 12, category: 'Beverages', store: 'Carrefour' },
  { id: 'g10', name: 'Coca-Cola 6x330ml', price: 18, category: 'Beverages', store: 'Carrefour' }
];

// Helper function to find restaurant by name (fuzzy matching)
export function findRestaurant(query) {
  const q = query.toLowerCase();
  return RESTAURANTS.find(r => 
    r.name.toLowerCase().includes(q) || 
    r.cuisine.toLowerCase().includes(q)
  );
}

// Helper function to search menu items
export function searchMenuItems(query) {
  const q = query.toLowerCase();
  const results = [];
  
  RESTAURANTS.forEach(restaurant => {
    restaurant.menu.forEach(item => {
      if (item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)) {
        results.push({
          ...item,
          restaurant: restaurant.name,
          restaurantId: restaurant.id,
          deliveryTime: restaurant.deliveryTime,
          deliveryFee: restaurant.deliveryFee
        });
      }
    });
  });
  
  return results;
}

// Get popular items
export function getPopularItems() {
  const popular = [];
  
  RESTAURANTS.forEach(restaurant => {
    restaurant.menu
      .filter(item => item.popular)
      .forEach(item => {
        popular.push({
          ...item,
          restaurant: restaurant.name,
          restaurantId: restaurant.id,
          deliveryTime: restaurant.deliveryTime
        });
      });
  });
  
  return popular;
}

// Get items by cuisine
export function getItemsByCuisine(cuisine) {
  const restaurant = RESTAURANTS.find(r => 
    r.cuisine.toLowerCase() === cuisine.toLowerCase()
  );
  
  if (!restaurant) return [];
  
  return restaurant.menu.map(item => ({
    ...item,
    restaurant: restaurant.name,
    restaurantId: restaurant.id,
    deliveryTime: restaurant.deliveryTime
  }));
}

export default RESTAURANTS;
