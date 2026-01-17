import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Star, Truck, Shield, ArrowLeft, Check } from 'lucide-react';
import './PartnerPage.css';

// Partner vendor data (synced with backend)
const PARTNER_VENDORS = {
  'techzone-qatar': {
    id: 'techzone-qatar',
    name: 'TechZone Qatar',
    type: 'electronics',
    logo: '🎮',
    tagline: 'Your Gaming & Tech Destination',
    color: '#6366f1',
    trusted: true,
    rating: 4.7,
    reviews: 1247,
    deliveryTime: '1-2 days',
    inventory: {
      'ps5': { 
        available: true, 
        name: 'PlayStation 5', 
        price: 1899, 
        originalPrice: 2099,
        stock: 3,
        image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600',
        specs: ['Digital Edition', '825GB SSD', '4K Gaming', 'DualSense Controller Included']
      },
      'ps5-slim': { 
        available: true, 
        name: 'PlayStation 5 Slim', 
        price: 1799, 
        stock: 5,
        image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600',
        specs: ['Slim Edition', '1TB SSD', '4K Gaming', '30% Smaller']
      },
      'xbox-series-x': { 
        available: true, 
        name: 'Xbox Series X', 
        price: 1699, 
        stock: 4,
        image: 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=600',
        specs: ['1TB SSD', '4K @ 120fps', 'Xbox Game Pass Ready', 'Quick Resume']
      },
      'nintendo-switch': { 
        available: true, 
        name: 'Nintendo Switch OLED', 
        price: 1299, 
        stock: 7,
        image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=600',
        specs: ['7" OLED Screen', '64GB Storage', 'Neon Blue/Red Joy-Cons', 'Enhanced Audio']
      },
      'macbook-pro-m3': { 
        available: true, 
        name: 'MacBook Pro 14" M3', 
        price: 7499, 
        stock: 2,
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
        specs: ['Apple M3 Pro Chip', '18GB Unified Memory', '512GB SSD', 'Space Black']
      }
    }
  },
  
  'luxury-scents-doha': {
    id: 'luxury-scents-doha',
    name: 'Luxury Scents Doha',
    type: 'perfumes',
    logo: '🌸',
    tagline: 'Authentic Luxury Fragrances',
    color: '#ec4899',
    trusted: true,
    rating: 4.9,
    reviews: 892,
    deliveryTime: 'Same day',
    inventory: {
      'creed-aventus': { 
        available: true, 
        name: 'Creed Aventus', 
        price: 1299, 
        stock: 4,
        image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600',
        specs: ['100ml EDP', '100% Authentic', 'Gift Box Included', 'Batch Code Verified']
      },
      'tom-ford-oud': { 
        available: true, 
        name: 'Tom Ford Oud Wood', 
        price: 899, 
        stock: 6,
        image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600',
        specs: ['50ml EDP', 'Private Blend Collection', 'Unisex', 'Woody Oriental']
      },
      'baccarat-rouge': { 
        available: true, 
        name: 'Baccarat Rouge 540', 
        price: 1599, 
        stock: 2,
        image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600',
        specs: ['70ml EDP', 'Maison Francis Kurkdjian', 'Iconic Scent', 'Crystal Bottle']
      }
    }
  },
  
  'elite-fashion-qatar': {
    id: 'elite-fashion-qatar',
    name: 'Elite Fashion Qatar',
    type: 'fashion',
    logo: '👜',
    tagline: 'Luxury Fashion & Accessories',
    color: '#f59e0b',
    trusted: true,
    rating: 4.8,
    reviews: 654,
    deliveryTime: '2-3 days',
    inventory: {
      'louis-vuitton-bag': { 
        available: true, 
        name: 'Louis Vuitton Neverfull MM', 
        price: 5999, 
        stock: 2,
        image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
        specs: ['Monogram Canvas', '100% Authentic', 'Dust Bag Included', 'Receipt Provided']
      },
      'gucci-belt': { 
        available: true, 
        name: 'Gucci GG Marmont Belt', 
        price: 1899, 
        stock: 5,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600',
        specs: ['Black Leather', 'Gold GG Buckle', 'Sizes 85-100cm', 'Made in Italy']
      }
    }
  }
};

export default function PartnerPage() {
  const { vendorId } = useParams();
  const [searchParams] = useSearchParams();
  const itemId = searchParams.get('item');
  
  const [vendor, setVendor] = useState(null);
  const [item, setItem] = useState(null);
  const [addedToCart, setAddedToCart] = useState(false);
  
  useEffect(() => {
    const v = PARTNER_VENDORS[vendorId];
    if (v) {
      setVendor(v);
      if (itemId && v.inventory[itemId]) {
        setItem(v.inventory[itemId]);
      }
    }
  }, [vendorId, itemId]);
  
  const handleAddToCart = () => {
    setAddedToCart(true);
    // In real app, this would add to a partner cart
  };
  
  if (!vendor) {
    return (
      <div className="partner-page">
        <div className="partner-not-found">
          <h2>Partner not found</h2>
          <p>This vendor is not available.</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="partner-page" style={{ '--partner-color': vendor.color }}>
      {/* Partner Header - Shows this is NOT Snoonu */}
      <header className="partner-header">
        <div className="partner-header-content">
          <a href="/" className="partner-back">
            <ArrowLeft size={20} />
            <span>Back to Snoonu</span>
          </a>
          <div className="partner-brand">
            <span className="partner-logo">{vendor.logo}</span>
            <div className="partner-info">
              <h1>{vendor.name}</h1>
              <p>{vendor.tagline}</p>
            </div>
          </div>
          <div className="partner-trust">
            <Shield size={16} />
            <span>Snoonu Trusted Partner</span>
          </div>
        </div>
      </header>
      
      {/* Partner Stats */}
      <div className="partner-stats">
        <div className="partner-stat">
          <Star size={18} fill="currentColor" />
          <span>{vendor.rating}</span>
          <span className="stat-label">({vendor.reviews} reviews)</span>
        </div>
        <div className="partner-stat">
          <Truck size={18} />
          <span>{vendor.deliveryTime}</span>
        </div>
      </div>
      
      {/* Product Detail */}
      {item ? (
        <div className="partner-product">
          <div className="product-image-container">
            <img src={item.image} alt={item.name} className="product-image" />
            {item.originalPrice && (
              <div className="product-badge">
                Save {Math.round((1 - item.price / item.originalPrice) * 100)}%
              </div>
            )}
          </div>
          
          <div className="product-details">
            <h2 className="product-name">{item.name}</h2>
            
            <div className="product-pricing">
              <span className="product-price">{item.price} QR</span>
              {item.originalPrice && (
                <span className="product-original">{item.originalPrice} QR</span>
              )}
            </div>
            
            <div className="product-stock">
              {item.stock <= 3 ? (
                <span className="stock-low">Only {item.stock} left in stock</span>
              ) : (
                <span className="stock-ok">In Stock</span>
              )}
            </div>
            
            <div className="product-specs">
              <h3>Specifications</h3>
              <ul>
                {item.specs?.map((spec, idx) => (
                  <li key={idx}>
                    <Check size={14} />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <button 
              className={`product-add-btn ${addedToCart ? 'added' : ''}`}
              onClick={handleAddToCart}
              disabled={addedToCart}
            >
              {addedToCart ? (
                <>
                  <Check size={20} />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={20} />
                  <span>Add to Cart - {item.price} QR</span>
                </>
              )}
            </button>
            
            <p className="product-note">
              This item is sold by <strong>{vendor.name}</strong>, a Snoonu trusted partner.
              Your order will be fulfilled directly by the partner.
            </p>
          </div>
        </div>
      ) : (
        /* Product Grid if no specific item selected */
        <div className="partner-products">
          <h2>Available Products</h2>
          <div className="products-grid">
            {Object.entries(vendor.inventory).map(([id, product]) => (
              product.available && (
                <a 
                  key={id} 
                  href={`/partner/${vendorId}?item=${id}`}
                  className="product-card"
                >
                  <img src={product.image} alt={product.name} />
                  <div className="product-card-info">
                    <h3>{product.name}</h3>
                    <p className="product-card-price">{product.price} QR</p>
                    {product.stock <= 3 && (
                      <span className="product-card-stock">Only {product.stock} left</span>
                    )}
                  </div>
                </a>
              )
            ))}
          </div>
        </div>
      )}
      
      {/* Partner Footer */}
      <footer className="partner-footer">
        <div className="partner-footer-trust">
          <Shield size={20} />
          <div>
            <strong>Snoonu Partner Program</strong>
            <p>This vendor is verified and trusted by Snoonu. All transactions are protected.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
