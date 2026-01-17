# Snoonu Memory AI - Hackathon Demo

A pixel-faithful replica of the Snoonu website with integrated AI assistant UI shells for the hackathon demo.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Then open **http://localhost:5173** in your browser.

## 🎯 What's Included

### Snoonu Website Replica
- **Header** - Snoonu branding, search, navigation, cart
- **Hero Section** - Promotional banners and category links
- **Product Grid** - Market items with prices in QR
- **Restaurant Listings** - Food cards with ratings, delivery times, promos
- **Grocery Section** - Essential items
- **Cart Panel** - Slide-out cart with order summary
- **Footer** - Links, social media, app downloads

### AI Overlay Zones (UI Shells)

#### 1. AI Chat Panel
- Floating chat assistant (bottom-right)
- Message bubbles with user/bot avatars
- Input box with send button
- Proactive message simulation
- Suggestion cards with "Add to Cart" buttons

#### 2. Voice Interaction
- Microphone button for voice input
- "Listening" indicator with animated bars
- "Speaking" indicator
- Speaker toggle for voice output

#### 3. AI Suggestion Panel
- Personalized recommendations (top-right)
- Tabs: For You / Family / Team
- Item lists with quantities and prices
- Confidence percentage
- "Why this?" reasoning
- One-click "Order Now" button

#### 4. AI Floating Bar
- Always-visible bar at bottom of screen
- Rotating tips and suggestions
- Quick action buttons
- Opens full chat panel

## 🎨 Design System

- **Primary Red**: `#E31837`
- **Gradient**: `#E31837` → `#ff6b6b`
- **Font**: Inter, system-ui
- **Cards**: Rounded corners (2xl), subtle shadows
- **Icons**: Lucide React

## 📁 Project Structure

```
src/
├── components/
│   ├── ai/
│   │   ├── AIAssistant.jsx      # Chat panel
│   │   ├── AISuggestionPanel.jsx # Recommendation panel
│   │   └── AIFloatingBar.jsx    # Bottom bar
│   ├── Header.jsx
│   ├── Sidebar.jsx
│   ├── HeroSection.jsx
│   ├── ProductCard.jsx
│   ├── ProductGrid.jsx
│   ├── RestaurantCard.jsx
│   ├── RestaurantsSection.jsx
│   ├── GrocerySection.jsx
│   ├── CartPanel.jsx
│   ├── BrandsSection.jsx
│   ├── CategoryFilters.jsx
│   └── Footer.jsx
├── data/
│   └── staticData.js            # All demo data
├── App.jsx
├── main.jsx
└── index.css
```

## 🎪 Demo Flow for Judges

1. **Open the website** - See Snoonu homepage
2. **Wait 5 seconds** - AI proactively messages: "Hey Ahmed! Looks like it's lunch time..."
3. **Click AI button** - Full chat panel opens
4. **Try voice button** - Shows "Listening..." indicator
5. **Check suggestion panel** - See personalized, family, and team order suggestions
6. **Open cart** - View pre-populated order
7. **Explore sections** - Restaurants, grocery, products

## 🔮 Future: AI Brain Integration

The UI shells are ready to be powered by the AI brain that will:
- Remember user preferences and family members
- Predict orders based on time, weather, habits
- Proactively suggest meals before users ask
- Handle voice conversations in Arabic & English
- Bundle orders across food + grocery
- Optimize delivery routes

---

**"This is Snoonu... but with an AI inside waiting to wake up."**
