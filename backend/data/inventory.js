// Snoonu Inventory System - Demo Data
// Shows which items are available in Snoonu vs need partner fulfillment

// Items available IN Snoonu (primary inventory)
export const SNOONU_INVENTORY = {
  // Food - fully stocked
  food: {
    available: true,
    categories: ['restaurants', 'groceries', 'snacks', 'beverages']
  },
  
  // Electronics - LIMITED availability
  electronics: {
    available: 'partial',
    items: {
      'iphone-15': { available: true, name: 'iPhone 15', price: 3299, stock: 5 },
      'iphone-15-pro': { available: true, name: 'iPhone 15 Pro', price: 4499, stock: 3 },
      'samsung-s24': { available: true, name: 'Samsung Galaxy S24', price: 2999, stock: 4 },
      // These are NOT available in Snoonu - route to partners
      'ps5': { available: false, name: 'PlayStation 5', price: null },
      'ps5-slim': { available: false, name: 'PlayStation 5 Slim', price: null },
      'xbox-series-x': { available: false, name: 'Xbox Series X', price: null },
      'nintendo-switch': { available: false, name: 'Nintendo Switch', price: null },
      'macbook-pro-m3': { available: false, name: 'MacBook Pro M3', price: null },
      'lg-oled-tv': { available: false, name: 'LG OLED 65" TV', price: null },
      'gaming-pc': { available: false, name: 'Gaming PC', price: null },
      'airpods': { available: false, name: 'AirPods', price: null },
      'airpods-pro': { available: false, name: 'AirPods Pro', price: null },
      'ipad-pro': { available: false, name: 'iPad Pro', price: null },
      'apple-watch': { available: false, name: 'Apple Watch', price: null }
    }
  },
  
  // Perfumes - LIMITED availability
  perfumes: {
    available: 'partial',
    items: {
      'lattafa-khamrah': { available: true, name: 'Lattafa Khamrah', price: 120, stock: 8 },
      'armaf-club': { available: true, name: 'Armaf Club de Nuit', price: 85, stock: 12 },
      // NOT available
      'creed-aventus': { available: false, name: 'Creed Aventus', price: null },
      'tom-ford-oud': { available: false, name: 'Tom Ford Oud Wood', price: null },
      'baccarat-rouge': { available: false, name: 'Baccarat Rouge 540', price: null }
    }
  },
  
  // Fashion - LIMITED
  fashion: {
    available: 'partial',
    items: {
      'nike-airmax': { available: true, name: 'Nike Air Max', price: 599, stock: 6 },
      'adidas-ultraboost': { available: true, name: 'Adidas Ultraboost', price: 649, stock: 4 },
      // NOT available
      'louis-vuitton-bag': { available: false, name: 'Louis Vuitton Neverfull', price: null },
      'gucci-belt': { available: false, name: 'Gucci GG Belt', price: null },
      'rolex-submariner': { available: false, name: 'Rolex Submariner', price: null }
    }
  }
};

// Partner vendors that have items Snoonu doesn't stock
export const PARTNER_VENDORS = {
  'techzone-qatar': {
    id: 'techzone-qatar',
    name: 'TechZone Qatar',
    type: 'electronics',
    logo: '🎮',
    trusted: true,
    rating: 4.7,
    deliveryTime: '1-2 days',
    inventory: {
      'ps5': { 
        available: true, 
        name: 'PlayStation 5', 
        price: 1899, 
        originalPrice: 2099,
        stock: 3,
        image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400',
        specs: 'Digital Edition, 825GB SSD, 4K Gaming'
      },
      'ps5-slim': { 
        available: true, 
        name: 'PlayStation 5 Slim', 
        price: 1799, 
        stock: 5,
        image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400',
        specs: 'Slim Edition, 1TB SSD, 4K Gaming'
      },
      'xbox-series-x': { 
        available: true, 
        name: 'Xbox Series X', 
        price: 1699, 
        stock: 4,
        image: 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=400',
        specs: '1TB SSD, 4K Gaming, Game Pass Ready'
      },
      'nintendo-switch': { 
        available: true, 
        name: 'Nintendo Switch OLED', 
        price: 1299, 
        stock: 7,
        image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=400',
        specs: 'OLED Model, 64GB, Neon Blue/Red'
      },
      'macbook-pro-m3': { 
        available: true, 
        name: 'MacBook Pro 14" M3', 
        price: 7499, 
        stock: 2,
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
        specs: 'M3 Pro, 18GB RAM, 512GB SSD, Space Black'
      },
      'lg-oled-tv': { 
        available: true, 
        name: 'LG OLED 65" C3', 
        price: 6999, 
        stock: 1,
        image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
        specs: '65" OLED evo, 4K, 120Hz, WebOS'
      },
      'gaming-pc': { 
        available: true, 
        name: 'ROG Gaming PC', 
        price: 5499, 
        stock: 2,
        image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400',
        specs: 'RTX 4070, Intel i7-13700K, 32GB RAM, 1TB SSD'
      },
      'airpods': { 
        available: true, 
        name: 'AirPods 3rd Gen', 
        price: 699, 
        stock: 8,
        image: 'https://images.unsplash.com/photo-1606741965326-cb990ae01bb2?w=400',
        specs: 'Spatial Audio, MagSafe Case, 6hr Battery'
      },
      'airpods-pro': { 
        available: true, 
        name: 'AirPods Pro 2nd Gen', 
        price: 999, 
        stock: 5,
        image: 'https://images.unsplash.com/photo-1606741965326-cb990ae01bb2?w=400',
        specs: 'Active Noise Cancellation, USB-C, Adaptive Audio'
      },
      'ipad-pro': { 
        available: true, 
        name: 'iPad Pro 12.9"', 
        price: 4299, 
        stock: 3,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400',
        specs: 'M2 Chip, 256GB, WiFi, Space Gray'
      },
      'apple-watch': { 
        available: true, 
        name: 'Apple Watch Ultra 2', 
        price: 3199, 
        stock: 4,
        image: 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=400',
        specs: '49mm, Titanium, GPS + Cellular'
      }
    }
  },
  
  'luxury-scents-doha': {
    id: 'luxury-scents-doha',
    name: 'Luxury Scents Doha',
    type: 'perfumes',
    logo: '🌸',
    trusted: true,
    rating: 4.9,
    deliveryTime: 'Same day',
    inventory: {
      'creed-aventus': { 
        available: true, 
        name: 'Creed Aventus', 
        price: 1299, 
        stock: 4,
        image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400',
        specs: '100ml EDP, Authentic, Gift Box'
      },
      'tom-ford-oud': { 
        available: true, 
        name: 'Tom Ford Oud Wood', 
        price: 899, 
        stock: 6,
        image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400',
        specs: '50ml EDP, Unisex, Private Blend'
      },
      'baccarat-rouge': { 
        available: true, 
        name: 'Baccarat Rouge 540', 
        price: 1599, 
        stock: 2,
        image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400',
        specs: '70ml EDP, Maison Francis Kurkdjian'
      }
    }
  },
  
  'elite-fashion-qatar': {
    id: 'elite-fashion-qatar',
    name: 'Elite Fashion Qatar',
    type: 'fashion',
    logo: '👜',
    trusted: true,
    rating: 4.8,
    deliveryTime: '2-3 days',
    inventory: {
      'louis-vuitton-bag': { 
        available: true, 
        name: 'Louis Vuitton Neverfull MM', 
        price: 5999, 
        stock: 2,
        image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400',
        specs: 'Monogram Canvas, Authentic, Dust Bag Included'
      },
      'gucci-belt': { 
        available: true, 
        name: 'Gucci GG Marmont Belt', 
        price: 1899, 
        stock: 5,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
        specs: 'Black Leather, Gold Buckle, Size 85-100'
      },
      'rolex-submariner': { 
        available: false, 
        name: 'Rolex Submariner', 
        price: null,
        waitlist: true,
        specs: 'Currently on waitlist'
      }
    }
  }
};

// Check if item is available in Snoonu
export function checkSnoonuAvailability(itemId, category) {
  const cat = SNOONU_INVENTORY[category];
  if (!cat) return { available: false, reason: 'category_not_found' };
  
  if (cat.available === true) return { available: true };
  
  if (cat.items && cat.items[itemId]) {
    return cat.items[itemId];
  }
  
  return { available: false, reason: 'item_not_found' };
}

// Find item in partner inventory
export function findInPartnerInventory(itemId) {
  for (const [vendorId, vendor] of Object.entries(PARTNER_VENDORS)) {
    if (vendor.inventory[itemId]) {
      return {
        found: true,
        vendor: {
          id: vendorId,
          name: vendor.name,
          logo: vendor.logo,
          rating: vendor.rating,
          deliveryTime: vendor.deliveryTime
        },
        item: vendor.inventory[itemId]
      };
    }
  }
  return { found: false };
}

// Search for unavailable item across partners
export function searchPartners(query) {
  const results = [];
  const queryLower = query.toLowerCase();
  
  for (const [vendorId, vendor] of Object.entries(PARTNER_VENDORS)) {
    for (const [itemId, item] of Object.entries(vendor.inventory)) {
      if (item.name.toLowerCase().includes(queryLower) && item.available) {
        results.push({
          vendorId,
          vendorName: vendor.name,
          vendorLogo: vendor.logo,
          vendorRating: vendor.rating,
          deliveryTime: vendor.deliveryTime,
          itemId,
          ...item
        });
      }
    }
  }
  
  return results;
}
