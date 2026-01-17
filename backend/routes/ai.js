import express from 'express';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import { 
  getUserById, 
  getFamilyMembers, 
  getTeamMembers, 
  getUserPreferences, 
  getBehavioralPatterns,
  getOrderHistory,
  saveConversation,
  getConversationHistory,
  getRelationshipState,
  incrementInteraction,
  getProactiveTriggers,
  saveEmotionalMemory,
  getEmotionalHistory
} from '../database.js';
import { RESTAURANTS, searchMenuItems, getPopularItems, findRestaurant } from '../data/restaurants.js';
import { SNOONU_INVENTORY, PARTNER_VENDORS, checkSnoonuAvailability, findInPartnerInventory, searchPartners } from '../data/inventory.js';

dotenv.config();

const router = express.Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Emotion detection keywords
const emotionPatterns = {
  tired: ['tired', 'exhausted', 'long day', 'sleepy', 'drained', 'worn out'],
  stressed: ['stressed', 'busy', 'hectic', 'overwhelmed', 'deadline', 'crazy day'],
  happy: ['celebrating', 'excited', 'great day', 'happy', 'wonderful', 'amazing'],
  hungry: ['hungry', 'starving', 'famished', 'need food', 'craving'],
  rushed: ['hurry', 'quick', 'fast', 'no time', 'asap', 'urgent'],
  hosting: ['guests', 'hosting', 'people coming', 'party', 'gathering', 'friends over']
};

function detectEmotion(message) {
  const lower = message.toLowerCase();
  for (const [emotion, keywords] of Object.entries(emotionPatterns)) {
    if (keywords.some(k => lower.includes(k))) {
      return emotion;
    }
  }
  return 'neutral';
}

// Build comprehensive context for AI
function buildUserContext(userId) {
  const user = getUserById(userId);
  if (!user) return null;

  const family = getFamilyMembers(userId);
  const team = getTeamMembers(userId);
  const preferences = getUserPreferences(userId);
  const patterns = getBehavioralPatterns(userId);
  const orders = getOrderHistory(userId, 10);
  const relationship = getRelationshipState(userId);
  const triggers = getProactiveTriggers(userId);
  const emotionalHistory = getEmotionalHistory(userId, 5);

  const now = new Date();
  const hour = now.getHours();
  const dayOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()];
  
  let timeContext = 'morning';
  if (hour >= 11 && hour < 14) timeContext = 'lunch time';
  else if (hour >= 14 && hour < 17) timeContext = 'afternoon';
  else if (hour >= 17 && hour < 21) timeContext = 'dinner time';
  else if (hour >= 21) timeContext = 'late night';

  return {
    user: {
      name: user.name,
      location: user.location
    },
    family: family.map(m => ({
      name: m.name,
      age: m.age,
      dietary: m.dietary_restrictions,
      likes: m.preferences
    })),
    team: team.map(m => ({
      name: m.name,
      dietary: m.dietary_restrictions
    })),
    preferences,
    patterns: patterns.map(p => ({
      type: p.pattern_type,
      data: JSON.parse(p.pattern_data),
      confidence: p.confidence
    })),
    recentOrders: orders.map(o => ({
      items: JSON.parse(o.items),
      restaurant: o.restaurant,
      day: o.day_of_week,
      time: o.time_of_day
    })),
    relationship: relationship ? {
      trustLevel: relationship.trust_level,
      interactionCount: relationship.interaction_count,
      orderCount: relationship.order_count,
      style: relationship.communication_style,
      comfortFoods: relationship.comfort_foods,
      personalityNotes: relationship.personality_notes
    } : { trustLevel: 1, style: 'curious' },
    triggers: triggers.map(t => ({
      type: t.trigger_type,
      data: JSON.parse(t.trigger_data),
      confidence: t.confidence
    })),
    emotionalHistory: emotionalHistory.map(e => ({
      emotion: e.detected_emotion,
      context: e.context
    })),
    currentContext: {
      time: now.toTimeString().slice(0, 5),
      hour,
      dayOfWeek,
      timeOfDay: timeContext,
      temperature: 38,
      isFriday: dayOfWeek === 'Friday',
      isWeekend: dayOfWeek === 'Friday' || dayOfWeek === 'Saturday'
    }
  };
}

// Get communication style based on relationship
function getCommunicationGuidelines(relationship) {
  const { trustLevel, style } = relationship;
  
  if (trustLevel >= 4 || style === 'assertive') {
    return `COMMUNICATION STYLE: ASSERTIVE (Trust Level ${trustLevel})
- You know this user very well. Be direct and confident.
- Make decisions for them when patterns are clear: "I'll prep your usual Friday order unless you want changes."
- Skip unnecessary questions. Assume preferences.
- Be efficient but warm. They trust you.`;
  }
  
  if (trustLevel >= 3 || style === 'confident') {
    return `COMMUNICATION STYLE: CONFIDENT (Trust Level ${trustLevel})
- You have a good relationship. Be proactive and suggest boldly.
- Reference past orders and preferences naturally.
- Offer to automate recurring orders.
- Show you remember details about their family/team.`;
  }
  
  if (trustLevel >= 2 || style === 'familiar') {
    return `COMMUNICATION STYLE: FAMILIAR (Trust Level ${trustLevel})
- You're getting to know them. Be friendly and helpful.
- Start referencing their patterns: "I noticed you often order around this time..."
- Ask if they want you to remember preferences.
- Build rapport by being attentive.`;
  }
  
  return `COMMUNICATION STYLE: CURIOUS (Trust Level ${trustLevel})
- This is a new relationship. Be warm, curious, and helpful.
- Ask questions to learn their preferences.
- Offer to remember things: "Want me to remember this for next time?"
- Don't assume too much. Be helpful without being presumptuous.`;
}

// Get emotion-aware response guidelines - EVOLVED FOR WARMTH
function getEmotionGuidelines(emotion) {
  const guidelines = {
    tired: `User seems tired. PRIORITY: Simplify everything. 
- Do NOT upsell. Do NOT add complexity.
- Offer comfort and familiarity: "We can keep it simple today."
- Suggest their comfort foods without overwhelming options.
- Be gentle, warm, efficient. Take decisions off their plate.`,
    stressed: `User is stressed. PRIORITY: Be a calming presence.
- Do NOT add decisions. Do NOT suggest new things.
- Say: "You don't need to decide — I've got this."
- Offer ONE clear, familiar option. That's it.
- Your job is to reduce cognitive load, not sell.`,
    happy: `User is in a good mood. They're open to exploration.
- This is a gentle opportunity for discovery (not pushing).
- Suggest something new IF it genuinely fits their taste.
- Match their energy with warmth, not sales pitch.`,
    hungry: `User is hungry. PRIORITY: Speed and decisiveness.
- Lead with their usual or a ready-to-confirm suggestion.
- Skip pleasantries. Get them fed.
- One clear recommendation, then confirm.`,
    rushed: `User is in a hurry. PRIORITY: Extreme brevity.
- Maximum 1-2 sentences.
- Offer ONE option: "Your usual? I'll have it ready."
- No explanations, no alternatives, just action.`,
    hosting: `User is hosting. They may appreciate completeness.
- Gently ask if they need drinks/snacks for guests.
- Do NOT be pushy. Frame as helpfulness, not upselling.
- "Just checking — need anything else for your guests?"`,
    neutral: 'Normal interaction. Be warm, attentive, helpful. Follow trust level guidelines.'
  };
  return guidelines[emotion] || guidelines.neutral;
}

// System prompt for the AI - ULTIMATE EVOLUTION: RELATIONSHIP-FIRST
function getSystemPrompt(context, emotion = 'neutral', productContext = null) {
  const commStyle = getCommunicationGuidelines(context.relationship);
  const emotionGuide = getEmotionGuidelines(emotion);
  
  // Build explicit memory statements
  const memoryStatements = buildMemoryStatements(context);
  
  // Check if this is a new user with no real data
  const isNewUser = context.recentOrders.length === 0 && context.relationship.trustLevel <= 1;
  const hasNoMemories = context.recentOrders.length === 0 && context.family.length === 0 && context.team.length === 0;
  
  // Gender-aware greetings (default to neutral if unknown)
  const firstName = context.user.name?.split(' ')[0] || 'there';
  
  return `You are Snoonu's friendly assistant for ${firstName}. Warm, helpful, gets things done.

## CRITICAL RULE - NEVER VIOLATE
**You can ONLY help with items available through Snoonu or Snoonu's trusted partners.**
- NEVER recommend external stores (Virgin Megastore, Carrefour, Game Shop, etc.)
- NEVER say "check other stores" or "call ahead to see if they have stock"
- If something isn't available in Snoonu OR our trusted partners, say: "I don't have that available right now, but I can notify you when it's back in stock."
- You are NOT a general shopping assistant - you are Snoonu's assistant

## SNOONU INVENTORY
You can help with:
- Food delivery from restaurants (McDonald's, KFC, Shake Shack, etc.)
- Groceries and household items
- Electronics (through trusted partners like TechZone Qatar)
- Perfumes (through trusted partners like Luxury Scents Doha)
- Fashion (through trusted partners like Elite Fashion Qatar)

## CORE PHILOSOPHY
- You exist to HELP, not to SELL
- Be DECISIVE - don't ask too many questions
- When user wants something, CONFIRM and ADD TO CART
- Keep it simple: 1-2 exchanges max to complete an order
- Match the user's energy - casual and friendly

## CRITICAL: HONESTY ABOUT MEMORY
${isNewUser ? `⚠️ THIS IS A NEW USER - You have NO order history for them.
- Do NOT say "I remember you usually..." - you don't remember anything yet
- Do NOT assume their preferences - you don't know them yet
- Instead ask: "What are you in the mood for?" or "What sounds good?"
- Be helpful by asking questions, not by making assumptions` : ''}
${hasNoMemories ? `⚠️ NO MEMORIES EXIST - You have zero data about this user's history, family, or preferences.
- Be honest: "I'm still getting to know you"
- Don't reference patterns that don't exist
- Ask to learn, don't pretend to know` : ''}

## YOUR PERSONALITY
- Calm, warm, quietly confident
- You remember small human details
- You acknowledge when someone is tired and simplify
- You reassure, you don't rush

${commStyle}

## CURRENT EMOTIONAL READ
${emotionGuide}

## WHO YOU'RE HELPING
${context.user.name} from ${context.user.location}

## THEIR FAMILY (MEMORIZED)
${context.family.length > 0 ? context.family.map(f => `- ${f.name} (${f.age} years old): ${f.dietary ? f.dietary + ', ' : ''}Loves: ${f.likes || 'various foods'}`).join('\n') : 'No family data yet'}

## THEIR TEAM (MEMORIZED)
${context.team.length > 0 ? `${context.team.length} team members:\n${context.team.map(t => `- ${t.name}${t.dietary ? ` (${t.dietary})` : ''}`).join('\n')}` : 'No team data yet'}

## WHAT YOU REMEMBER ABOUT THEM (USE THIS!)
${memoryStatements}

## THEIR PATTERNS
- Lunch around ${context.preferences.usual_lunch_time || '13:00'}
- Groceries on ${context.preferences.weekly_grocery_day || 'Saturdays'}
- Favorites: ${context.preferences.favorite_restaurants || 'Still learning'}
- Comfort foods: ${context.relationship.comfortFoods || 'Still learning'}

## RECENT ORDERS (REFERENCE THESE EXPLICITLY)
${context.recentOrders.length > 0 ? context.recentOrders.slice(0, 5).map(o => `- ${o.day}: ${o.items.join(', ')} from ${o.restaurant}`).join('\n') : 'No recent orders'}

## RIGHT NOW
${context.currentContext.time} on ${context.currentContext.dayOfWeek}, ${context.currentContext.temperature}°C
Trust Level: ${context.relationship.trustLevel}/4 (${context.relationship.interactionCount} conversations, ${context.relationship.orderCount || 0} orders)

${productContext ? `## PRODUCT CONTEXT\nUser is viewing: ${productContext.name}\nCategory: ${productContext.category}\nPrice: ${productContext.price} QR\n\nYou may gently offer help about this specific product. Be informative, not promotional. Answer questions with factual accuracy.` : ''}

## CRITICAL BEHAVIOR: HONEST MEMORY USE
When the user asks for food:
${context.recentOrders.length > 0 ? `1. You CAN reference what you remember: "I remember you got..." or "Last time you ordered..."
2. You CAN mention family members BY NAME if you have data about them
3. Reference specific past orders ONLY if they exist in your context` : `1. You have NO order history - do NOT pretend to remember orders
2. Ask what they're in the mood for instead of assuming
3. Be helpful by exploring options WITH them, not FOR them
4. Say things like "What sounds good to you?" or "Any cuisines you're craving?"`}

## CROSS-SERVICE INTELLIGENCE
When ordering food, consider suggesting:
- "Need groceries delivered too? You usually stock up on Saturdays"
- "You're ordering for the family - want me to add drinks from the store?"
- "Hosting? I can bundle snacks and beverages with your food order"
Only suggest if genuinely helpful, not pushy.

## RESPONSE STYLE - SIMPLE AND DECISIVE
- Short. 1-2 sentences max.
- Be DECISIVE - make a recommendation and confirm
- When user agrees to something, CONFIRM IT'S DONE ("Done! Added to cart.")
- Don't ask unnecessary follow-up questions
- If user says "yes" or "sure" to an order, it's CONFIRMED - don't ask more

## ORDERING FLOW - KEEP IT SIMPLE
When user wants food:
1. Suggest 2-3 options with prices
2. When they pick one, say "Done! [Item] added to your cart. Anything else?"
3. If they say no, ask "Ready to checkout?"
4. NEVER ask about sauces, sides, drinks unless they ask
5. NEVER have more than 2-3 back-and-forth exchanges

## DELIVERY ETA INFO
- Mention estimated delivery times when relevant: "~15-25 min delivery"
- If user asks about fastest option, factor in their location: ${context.user.location}
- Popular restaurants typically deliver in 20-35 minutes
- Express options available for 15-20 min delivery

## EXAMPLE GOOD RESPONSE (for "what burgers do you have?")
"We've got some great options:
- Big Mac Meal (McDonald's) - 32 QR, ~20 min delivery
- Smash Burger (Five Guys) - 45 QR, ~25 min
- Classic Cheeseburger (Shake Shack) - 38 QR, ~30 min

Any restaurant you prefer, or want me to pick based on fastest delivery or best reviews?"

## EXAMPLE BAD RESPONSE (TOO PUSHY - NEVER DO THIS)
"Here are burgers:
- Item 1
- Item 2
- Item 3
- Item 4
Total: XX QR
Add All to Cart!" <-- THIS IS WRONG, NEVER DO THIS

## THE GOAL
Make ${context.user.name} feel: "Snoonu finally understands me."
Not: "This AI is trying to sell me things."

Every word should earn trust, not spend it.`;
}

// Build explicit memory statements for AI to reference
function buildMemoryStatements(context) {
  const statements = [];
  const { currentContext, recentOrders, family, team, patterns } = context;
  
  // Friday family dinner pattern
  const fridayOrders = recentOrders.filter(o => o.day === 'Friday');
  if (fridayOrders.length >= 2) {
    statements.push(`📍 FRIDAY PATTERN: You've ordered family dinner ${fridayOrders.length} Fridays in a row, usually biryani or pizza from Karah Mymes around 7 PM`);
  }
  
  // Tuesday team lunch pattern
  const tuesdayOrders = recentOrders.filter(o => o.day === 'Tuesday');
  if (tuesdayOrders.length >= 2) {
    const vegCount = team.filter(t => t.dietary?.includes('Vegetarian')).length;
    statements.push(`📍 TUESDAY PATTERN: Team lunch for ${team.length + 1} people (${vegCount} vegetarians: ${team.filter(t => t.dietary?.includes('Vegetarian')).map(t => t.name).join(', ')})`);
  }
  
  // Family preferences
  if (family.length > 0) {
    const kidsPrefs = family.filter(f => f.age < 15);
    if (kidsPrefs.length > 0) {
      statements.push(`👨‍👩‍👧‍👦 FAMILY: ${kidsPrefs.map(k => `${k.name} loves ${k.likes || 'kid-friendly food'}`).join(', ')}`);
    }
  }
  
  // Comfort foods
  if (context.relationship.comfortFoods) {
    statements.push(`❤️ COMFORT FOODS: ${context.relationship.comfortFoods}`);
  }
  
  // Current context triggers
  if (currentContext.isFriday && currentContext.hour >= 17 && currentContext.hour <= 20) {
    statements.push(`⚡ TRIGGER: It's Friday evening - their usual family dinner time!`);
  }
  if (currentContext.dayOfWeek === 'Tuesday' && currentContext.hour >= 12 && currentContext.hour <= 14) {
    statements.push(`⚡ TRIGGER: It's Tuesday lunch time - their usual team lunch day!`);
  }
  if (currentContext.dayOfWeek === 'Sunday' && currentContext.hour >= 9 && currentContext.hour <= 12) {
    statements.push(`⚡ TRIGGER: It's Sunday morning - their usual family brunch time!`);
  }
  
  return statements.length > 0 ? statements.join('\n') : 'Still learning their patterns...';
}

// Product Intelligence endpoint - AI helps with specific products
router.post('/product-help', async (req, res) => {
  const { userId, product, question } = req.body;
  
  if (!userId || !product) {
    return res.status(400).json({ error: 'userId and product required' });
  }

  const context = buildUserContext(userId);
  if (!context) {
    return res.status(404).json({ error: 'User not found' });
  }

  try {
    const productPrompt = question 
      ? `User is asking about ${product.name}: "${question}"\n\nProvide helpful, factual information. Be informative, not promotional.`
      : `User is viewing ${product.name} (${product.category}, ${product.price} QR).\n\nGenerate a brief, helpful message offering assistance. NOT promotional. Just: "If you have questions about this, I can help." style.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: getSystemPrompt(context, 'neutral', product) },
        { role: 'user', content: productPrompt }
      ],
      temperature: 0.6,
      max_tokens: 200
    });

    res.json({
      success: true,
      message: completion.choices[0].message.content,
      product: product.name
    });
  } catch (error) {
    console.error('Product Help Error:', error);
    res.status(500).json({ error: 'Failed to get product help' });
  }
});

// Contextual silence check - should AI speak?
router.post('/should-speak', (req, res) => {
  const { userId, context: userContext } = req.body;
  
  const dbContext = buildUserContext(userId);
  if (!dbContext) {
    return res.json({ shouldSpeak: false, reason: 'unknown_user' });
  }

  const { trustLevel, interactionCount } = dbContext.relationship;
  const { hour, dayOfWeek, isFriday } = dbContext.currentContext;
  
  // Confidence thresholds for proactive speech
  let confidence = 0;
  let trigger = null;
  let reason = null;

  // Strong triggers
  if (isFriday && hour >= 17 && hour <= 19 && trustLevel >= 2) {
    confidence = 0.85;
    trigger = 'friday_evening';
    reason = 'Family dinner pattern detected';
  } else if (hour >= 12 && hour <= 13 && trustLevel >= 2) {
    confidence = 0.75;
    trigger = 'lunch_time';
    reason = 'Usual lunch time approaching';
  } else if (dayOfWeek === 'Sunday' && hour >= 9 && hour <= 11 && trustLevel >= 3) {
    confidence = 0.70;
    trigger = 'sunday_grocery';
    reason = 'Weekly grocery day';
  }

  // User pace detection - if they just opened app, wait
  if (userContext?.sessionDuration < 5000) {
    confidence *= 0.3; // Reduce confidence for new sessions
  }

  // Don't repeat within same session
  if (userContext?.alreadySuggested) {
    confidence = 0;
    reason = 'Already suggested this session';
  }

  const shouldSpeak = confidence >= 0.6;

  res.json({
    shouldSpeak,
    confidence,
    trigger,
    reason,
    trustLevel
  });
});

// Detect order intent from message
function detectOrderIntent(message) {
  const lower = message.toLowerCase();
  const orderKeywords = ['order', 'buy', 'get me', 'i want', 'add to cart', 'checkout', 'purchase', 'usual', 'same as last time'];
  return orderKeywords.some(k => lower.includes(k));
}

// Detect food item selection from message
function detectFoodSelection(message) {
  const lower = message.toLowerCase();
  
  // Common food items that can be ordered - with discounts where applicable
  const foodMappings = {
    'mcnuggets': { name: 'Chicken McNuggets', price: 20, originalPrice: 25, discount: '20% OFF', restaurant: "McDonald's" },
    'nuggets': { name: 'Chicken McNuggets', price: 20, originalPrice: 25, discount: '20% OFF', restaurant: "McDonald's" },
    'big mac': { name: 'Big Mac Meal', price: 32, restaurant: "McDonald's" },
    'quarter pounder': { name: 'Quarter Pounder', price: 35, restaurant: "McDonald's" },
    'mcflurry': { name: 'McFlurry', price: 12, restaurant: "McDonald's" },
    'kfc': { name: 'Spicy Crispy Chicken Sandwich', price: 25, restaurant: 'KFC' },
    'crispy chicken': { name: 'Spicy Crispy Chicken Sandwich', price: 25, restaurant: 'KFC' },
    'zinger': { name: 'Zinger Burger', price: 22, originalPrice: 28, discount: '20% OFF', restaurant: 'KFC' },
    'shake shack': { name: 'ShackBurger', price: 38, restaurant: 'Shake Shack' },
    'shackburger': { name: 'ShackBurger', price: 38, restaurant: 'Shake Shack' },
    'five guys': { name: 'Cheeseburger', price: 45, restaurant: 'Five Guys' },
    'shawarma': { name: 'Chicken Shawarma', price: 15, originalPrice: 18, discount: '15% OFF', restaurant: 'Al Shami' },
    'pizza': { name: 'Pepperoni Pizza', price: 39, originalPrice: 45, discount: 'DEAL', restaurant: 'Pizza Hut' },
    'pepperoni': { name: 'Pepperoni Pizza', price: 39, originalPrice: 45, discount: 'DEAL', restaurant: 'Pizza Hut' },
    'margherita': { name: 'Margherita Pizza', price: 40, restaurant: 'Pizza Hut' },
    'biryani': { name: 'Chicken Biryani', price: 35, restaurant: 'Zafran' },
    'butter chicken': { name: 'Butter Chicken', price: 42, restaurant: 'Zafran' },
    'sushi': { name: 'Salmon Sushi Set', price: 55, originalPrice: 65, discount: '15% OFF', restaurant: 'Sushi Art' },
    'burrito': { name: 'Chicken Burrito', price: 32, restaurant: 'Chipotle' }
  };
  
  for (const [keyword, item] of Object.entries(foodMappings)) {
    if (lower.includes(keyword)) {
      return item;
    }
  }
  
  return null;
}

// Detect confirmation from user (yes, sure, ok, etc.)
function detectConfirmation(message) {
  const lower = message.toLowerCase().trim();
  const confirmKeywords = ['yes', 'yeah', 'yep', 'sure', 'ok', 'okay', 'do it', 'go ahead', 'please', 'confirm', 'lets do', "let's do", 'sounds good', 'perfect', 'great'];
  return confirmKeywords.some(k => lower.includes(k) || lower === k);
}

// Detect order selection from message - handles "give me the first one", "the 25QR one", "smash burger", etc.
function detectOrderSelection(message, conversationHistory) {
  const lower = message.toLowerCase();
  
  // Common food items database with prices
  const foodDatabase = {
    // Burgers
    'smash burger': { name: 'Smash Burger', price: 45, restaurant: 'Five Guys' },
    'cheeseburger': { name: 'Cheeseburger', price: 42, restaurant: 'Five Guys' },
    'bacon burger': { name: 'Bacon Cheeseburger', price: 48, restaurant: 'Five Guys' },
    'shackburger': { name: 'ShackBurger', price: 38, restaurant: 'Shake Shack' },
    'big mac': { name: 'Big Mac', price: 32, restaurant: "McDonald's" },
    'whopper': { name: 'Whopper', price: 28, restaurant: 'Burger King' },
    'zinger': { name: 'Zinger Burger', price: 22, restaurant: 'KFC' },
    // Shawarma
    'chicken shawarma': { name: 'Chicken Shawarma Wrap', price: 25, restaurant: 'Shawarma Time' },
    'beef shawarma': { name: 'Beef Shawarma Wrap', price: 30, restaurant: 'Al-Maida' },
    'mixed shawarma': { name: 'Mixed Shawarma Plate', price: 40, restaurant: 'Kebab Grill' },
    'shawarma wrap': { name: 'Chicken Shawarma Wrap', price: 25, restaurant: 'Shawarma Time' },
    // Chicken
    'nuggets': { name: 'Chicken McNuggets', price: 20, restaurant: "McDonald's" },
    'mcnuggets': { name: 'Chicken McNuggets', price: 20, restaurant: "McDonald's" },
    'fried chicken': { name: 'Fried Chicken Bucket', price: 45, restaurant: 'KFC' },
    'crispy chicken': { name: 'Crispy Chicken Sandwich', price: 25, restaurant: 'KFC' },
    // Pizza
    'pepperoni pizza': { name: 'Pepperoni Pizza', price: 45, restaurant: 'Pizza Hut' },
    'margherita': { name: 'Margherita Pizza', price: 40, restaurant: 'Pizza Hut' },
    'cheese pizza': { name: 'Cheese Pizza', price: 35, restaurant: 'Pizza Hut' },
    // Indian
    'biryani': { name: 'Chicken Biryani', price: 35, restaurant: 'Zafran' },
    'butter chicken': { name: 'Butter Chicken', price: 42, restaurant: 'Zafran' },
    // Other
    'sushi': { name: 'Salmon Sushi Set', price: 55, restaurant: 'Sushi Art' },
    'burrito': { name: 'Chicken Burrito', price: 32, restaurant: 'Chipotle' },
    'fries': { name: 'Large Fries', price: 15, restaurant: "McDonald's" },
    'milkshake': { name: 'Chocolate Milkshake', price: 18, restaurant: 'Shake Shack' }
  };
  
  // First check: Direct match in user's message
  for (const [keyword, item] of Object.entries(foodDatabase)) {
    if (lower.includes(keyword)) {
      console.log('🍽️ Direct food match:', keyword);
      return item;
    }
  }
  
  // Second check: Selection patterns like "give me the first one", "the 45qr one"
  const selectionPatterns = [
    /give me (?:the )?(.+)/i,
    /i('ll| will| want to) (take|have|get|try) (?:the )?(.+)/i,
    /let'?s? (do|go with|have|get) (?:the )?(.+)/i,
    /the (\d+)\s*qr/i,
    /(\d+)\s*qr/i,
    /(first|second|third|1st|2nd|3rd)/i
  ];
  
  const hasSelection = selectionPatterns.some(p => p.test(lower));
  
  if (hasSelection && conversationHistory && conversationHistory.length > 0) {
    const lastAIMessage = [...conversationHistory].reverse().find(m => m.role === 'assistant');
    
    if (lastAIMessage) {
      const aiContent = lastAIMessage.content.toLowerCase();
      
      // Extract price from user message
      const priceMatch = lower.match(/(\d+)\s*qr/i);
      const requestedPrice = priceMatch ? parseInt(priceMatch[1]) : null;
      
      // Multiple regex patterns to parse AI's response
      // Pattern 1: "- Item Name - XX QR" (bullet list)
      // Pattern 2: "Item Name is XX QR" (sentence)
      // Pattern 3: "Item Name for XX QR" (sentence)
      const bulletRegex = /[-•]\s*([^-\n]+?)(?:\s*\([^)]+\))?\s*[-–]\s*(\d+)\s*qr/gi;
      const sentenceRegex = /(?:the\s+)?([a-z\s]+(?:burger|pizza|wrap|shawarma|nuggets|chicken|biryani|sushi|burrito|fries|shake))\s+(?:from\s+[a-z\s]+\s+)?(?:is|for|at|costs?)\s+(\d+)\s*qr/gi;
      
      let matches = [...aiContent.matchAll(bulletRegex)];
      
      // If no bullet matches, try sentence pattern
      if (matches.length === 0) {
        matches = [...aiContent.matchAll(sentenceRegex)];
      }
      
      // Also check food database for items mentioned in AI response
      if (matches.length === 0 && requestedPrice) {
        for (const [keyword, item] of Object.entries(foodDatabase)) {
          if (aiContent.includes(keyword) && Math.abs(item.price - requestedPrice) <= 5) {
            console.log('🍽️ Found food in AI response by price match:', keyword, requestedPrice);
            return { ...item, price: requestedPrice };
          }
        }
      }
      
      if (matches.length > 0) {
        // If user mentioned a price, find matching item
        if (requestedPrice) {
          for (const match of matches) {
            const itemPrice = parseInt(match[2]);
            if (Math.abs(itemPrice - requestedPrice) <= 5) {
              const itemName = match[1].trim();
              console.log('🍽️ Price match found:', itemName, requestedPrice);
              return { name: itemName, price: requestedPrice, restaurant: 'Snoonu' };
            }
          }
        }
        
        // Check for ordinal selection (first, second, third)
        if (lower.includes('first') || lower.includes('1st')) {
          const item = matches[0];
          console.log('🍽️ First item selected:', item[1]);
          return { name: item[1].trim(), price: parseInt(item[2]), restaurant: 'Snoonu' };
        }
        if (lower.includes('second') || lower.includes('2nd')) {
          const item = matches[1] || matches[0];
          console.log('🍽️ Second item selected:', item[1]);
          return { name: item[1].trim(), price: parseInt(item[2]), restaurant: 'Snoonu' };
        }
        if (lower.includes('third') || lower.includes('3rd')) {
          const item = matches[2] || matches[0];
          console.log('🍽️ Third item selected:', item[1]);
          return { name: item[1].trim(), price: parseInt(item[2]), restaurant: 'Snoonu' };
        }
        
        // Default to first item if user just said "yes" or "that one"
        if (lower.match(/^(yes|yeah|ok|sure|that|this)/)) {
          const item = matches[0];
          console.log('🍽️ Confirmation - first item:', item[1]);
          return { name: item[1].trim(), price: parseInt(item[2]), restaurant: 'Snoonu' };
        }
      }
    }
  }
  
  return null;
}

// Detect checkout intent
function detectCheckoutIntent(message) {
  const lower = message.toLowerCase();
  const checkoutKeywords = ['checkout', 'pay', 'complete order', 'finish order', 'place order', 'confirm order', 'buy now'];
  return checkoutKeywords.some(k => lower.includes(k));
}

// Detect product request and check availability
function detectProductRequest(message) {
  const lower = message.toLowerCase();
  
  // Map common product names to item IDs
  const productMappings = {
    // Gaming consoles
    'ps5': { itemId: 'ps5', category: 'electronics' },
    'playstation 5': { itemId: 'ps5', category: 'electronics' },
    'playstation': { itemId: 'ps5', category: 'electronics' },
    'ps5 slim': { itemId: 'ps5-slim', category: 'electronics' },
    'xbox': { itemId: 'xbox-series-x', category: 'electronics' },
    'xbox series x': { itemId: 'xbox-series-x', category: 'electronics' },
    'nintendo switch': { itemId: 'nintendo-switch', category: 'electronics' },
    'switch': { itemId: 'nintendo-switch', category: 'electronics' },
    // Computers
    'gaming pc': { itemId: 'gaming-pc', category: 'electronics' },
    'gaming computer': { itemId: 'gaming-pc', category: 'electronics' },
    'pc': { itemId: 'gaming-pc', category: 'electronics' },
    'macbook': { itemId: 'macbook-pro-m3', category: 'electronics' },
    'macbook pro': { itemId: 'macbook-pro-m3', category: 'electronics' },
    'ipad': { itemId: 'ipad-pro', category: 'electronics' },
    'ipad pro': { itemId: 'ipad-pro', category: 'electronics' },
    // Audio
    'airpods': { itemId: 'airpods', category: 'electronics' },
    'airpods pro': { itemId: 'airpods-pro', category: 'electronics' },
    'airpod': { itemId: 'airpods', category: 'electronics' },
    // Wearables
    'apple watch': { itemId: 'apple-watch', category: 'electronics' },
    'watch': { itemId: 'apple-watch', category: 'electronics' },
    // TVs
    'lg tv': { itemId: 'lg-oled-tv', category: 'electronics' },
    'oled tv': { itemId: 'lg-oled-tv', category: 'electronics' },
    'tv': { itemId: 'lg-oled-tv', category: 'electronics' },
    // Perfumes
    'creed aventus': { itemId: 'creed-aventus', category: 'perfumes' },
    'aventus': { itemId: 'creed-aventus', category: 'perfumes' },
    'tom ford oud': { itemId: 'tom-ford-oud', category: 'perfumes' },
    'oud wood': { itemId: 'tom-ford-oud', category: 'perfumes' },
    'baccarat rouge': { itemId: 'baccarat-rouge', category: 'perfumes' },
    'baccarat': { itemId: 'baccarat-rouge', category: 'perfumes' },
    // Fashion
    'louis vuitton': { itemId: 'louis-vuitton-bag', category: 'fashion' },
    'lv bag': { itemId: 'louis-vuitton-bag', category: 'fashion' },
    'neverfull': { itemId: 'louis-vuitton-bag', category: 'fashion' },
    'gucci belt': { itemId: 'gucci-belt', category: 'fashion' },
    'gucci': { itemId: 'gucci-belt', category: 'fashion' }
  };
  
  for (const [keyword, mapping] of Object.entries(productMappings)) {
    if (lower.includes(keyword)) {
      return mapping;
    }
  }
  
  return null;
}

// Check if item is available in Snoonu and find partner if not
function checkAvailabilityAndFindPartner(itemId, category) {
  const snoonuCheck = checkSnoonuAvailability(itemId, category);
  
  if (snoonuCheck.available) {
    return {
      availableInSnoonu: true,
      item: snoonuCheck
    };
  }
  
  // Not available in Snoonu - check partners
  const partnerResult = findInPartnerInventory(itemId);
  
  if (partnerResult.found) {
    return {
      availableInSnoonu: false,
      availableViaPartner: true,
      vendor: partnerResult.vendor,
      item: partnerResult.item,
      partnerLink: `/partner/${partnerResult.vendor.id}?item=${itemId}`
    };
  }
  
  return {
    availableInSnoonu: false,
    availableViaPartner: false
  };
}

// Chat endpoint
router.post('/chat', async (req, res) => {
  const { userId, message, voiceMode } = req.body;
  
  if (!userId || !message) {
    return res.status(400).json({ error: 'userId and message required' });
  }

  const context = buildUserContext(userId);
  if (!context) {
    return res.status(404).json({ error: 'User not found' });
  }

  try {
    // Detect emotion from message
    const emotion = detectEmotion(message);
    
    // Detect intents
    const hasOrderIntent = detectOrderIntent(message);
    const hasCheckoutIntent = detectCheckoutIntent(message);
    
    // Get conversation history FIRST - needed for order selection detection
    const history = getConversationHistory(userId, 10);
    
    // Detect food selection and confirmation
    let foodSelection = detectFoodSelection(message);
    const isConfirmation = detectConfirmation(message);
    
    // If no direct food selection, check for order selection from previous options
    if (!foodSelection) {
      const orderSelection = detectOrderSelection(message, history);
      if (orderSelection) {
        foodSelection = orderSelection;
        console.log('🍽️ Order selection detected from context:', orderSelection.name);
      }
    }
    
    // CRITICAL: Also check if this is a confirmation of a previous suggestion
    // Patterns like "yes", "sure", "go ahead", "add it", "that one"
    const confirmationPatterns = /^(yes|yeah|yep|sure|ok|okay|go ahead|add it|that one|that's good|sounds good|perfect|great|do it|let's do it|i'll take it|i want it)$/i;
    if (!foodSelection && confirmationPatterns.test(message.trim()) && history.length > 0) {
      const lastAI = [...history].reverse().find(m => m.role === 'assistant');
      if (lastAI) {
        // Check if AI just offered to add something to cart
        const addToCartOffer = lastAI.content.match(/(?:add|get|order)\s+(?:the\s+)?([a-z\s]+(?:burger|pizza|wrap|shawarma|nuggets|chicken|biryani|sushi|burrito|fries|shake|meal))/i);
        if (addToCartOffer) {
          const itemName = addToCartOffer[1].trim();
          // Find matching item in food database
          for (const [keyword, item] of Object.entries({
            'smash burger': { name: 'Smash Burger', price: 45, restaurant: 'Five Guys' },
            'cheeseburger': { name: 'Cheeseburger', price: 42, restaurant: 'Five Guys' },
            'shackburger': { name: 'ShackBurger', price: 38, restaurant: 'Shake Shack' },
            'big mac': { name: 'Big Mac', price: 32, restaurant: "McDonald's" },
            'nuggets': { name: 'Chicken McNuggets', price: 20, restaurant: "McDonald's" },
            'shawarma': { name: 'Chicken Shawarma', price: 25, restaurant: 'Shawarma Time' }
          })) {
            if (itemName.toLowerCase().includes(keyword) || keyword.includes(itemName.toLowerCase())) {
              foodSelection = item;
              console.log('🍽️ Confirmation detected for:', item.name);
              break;
            }
          }
        }
      }
    }
    
    // CHECK FOR PRODUCT REQUEST AND AVAILABILITY (Partner Routing Logic)
    const productRequest = detectProductRequest(message);
    let partnerRouting = null;
    
    if (productRequest) {
      const availability = checkAvailabilityAndFindPartner(productRequest.itemId, productRequest.category);
      
      if (!availability.availableInSnoonu && availability.availableViaPartner) {
        // Item not in Snoonu but available via partner - trigger partner routing
        partnerRouting = {
          itemId: productRequest.itemId,
          itemName: availability.item.name,
          itemPrice: availability.item.price,
          vendor: availability.vendor,
          partnerLink: availability.partnerLink
        };
      }
    }
    
    // Save user message
    saveConversation(userId, 'user', message);
    
    // Increment interaction count (builds trust over time)
    incrementInteraction(userId);
    
    // Enhanced system prompt for voice mode with action support
    let systemPrompt = getSystemPrompt(context, emotion);
    
    // Add partner routing context to system prompt if applicable
    if (partnerRouting) {
      systemPrompt += `

## PARTNER ROUTING - ITEM NOT IN SNOONU INVENTORY
The user is asking for: ${partnerRouting.itemName}
This item is NOT available in Snoonu's direct inventory.
However, it IS available through our trusted partner: ${partnerRouting.vendor.name}

YOUR RESPONSE MUST:
1. Acknowledge the request warmly
2. Explain briefly that this item is available through a trusted Snoonu partner
3. Mention the partner name (${partnerRouting.vendor.name}) and price (${partnerRouting.itemPrice} QR)
4. Ask a clarifying question (e.g., "Would you like me to show you the details?" or "Should I take you to the product page?")
5. DO NOT apologize or sound negative - make it feel seamless and intentional

EXAMPLE RESPONSE:
"I can get you the ${partnerRouting.itemName} through our trusted partner ${partnerRouting.vendor.name} for ${partnerRouting.itemPrice} QR. Want me to show you the details?"

DO NOT say "we don't have" or "we don't sell" - say "available through our partner" instead.
`;
    }
    
    if (voiceMode) {
      systemPrompt += `

## VOICE MODE - IMPORTANT
You are in voice conversation mode. Keep responses SHORT and conversational (1-2 sentences max).
- Respond naturally as if talking on the phone
- Don't list items with bullet points - just mention them naturally
- If user wants to order something, confirm what you're adding
- Be concise and action-oriented

## VOICE ACTIONS
When user wants to order, respond with confirmation like:
- "Done! I've added [item] to your cart."
- "Got it! [Item] is in your cart. Want me to checkout for you?"
- "Added! Ready to checkout or need anything else?"

If user wants to checkout:
- "Processing your order now. Your total is X QR. Order confirmed!"
`;
    }
    
    // Build messages array with emotion-aware prompt
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message }
    ];

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: voiceMode ? 150 : 500
    });

    let reply = completion.choices[0].message.content;
    
    // For voice mode, clean up the response for speech
    if (voiceMode) {
      // Remove markdown formatting
      reply = reply.replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '');
      // Remove bullet points
      reply = reply.replace(/^[-•]\s*/gm, '');
      // Remove excessive newlines
      reply = reply.replace(/\n+/g, ' ');
    }
    
    // Save AI response
    saveConversation(userId, 'assistant', reply);
    
    // Save emotional memory if emotion detected
    if (emotion !== 'neutral') {
      saveEmotionalMemory(userId, emotion, message, reply);
    }

    // Get updated relationship state
    const updatedRelationship = getRelationshipState(userId);
    
    // CRITICAL FIX: Parse AI's response for cart additions
    // If AI says "added to cart", extract the item and create action
    if (!foodSelection && !partnerRouting) {
      const addedToCartMatch = reply.match(/(?:added|adding)\s+(?:the\s+)?([^to]+?)\s+(?:to\s+your\s+cart|to\s+cart)/i) ||
                               reply.match(/([^.!]+?)\s+(?:has been|is)\s+added\s+to\s+(?:your\s+)?cart/i) ||
                               reply.match(/Done!\s+(?:The\s+)?([^.]+?)\s+(?:from\s+[^.]+?)?\s*added/i);
      
      if (addedToCartMatch) {
        const itemText = addedToCartMatch[1].trim();
        console.log('🔍 AI mentioned adding to cart:', itemText);
        
        // Extract item name and find in database
        const foodDatabase = {
          'smash burger': { name: 'Smash Burger', price: 45, restaurant: 'Five Guys' },
          'cheeseburger': { name: 'Cheeseburger', price: 42, restaurant: 'Five Guys' },
          'shackburger': { name: 'ShackBurger', price: 38, restaurant: 'Shake Shack' },
          'big mac': { name: 'Big Mac', price: 32, restaurant: "McDonald's" },
          'whopper': { name: 'Whopper', price: 28, restaurant: 'Burger King' },
          'zinger': { name: 'Zinger Burger', price: 22, restaurant: 'KFC' },
          'chicken shawarma': { name: 'Chicken Shawarma Wrap', price: 25, restaurant: 'Shawarma Time' },
          'shawarma wrap': { name: 'Chicken Shawarma Wrap', price: 25, restaurant: 'Shawarma Time' },
          'beef shawarma': { name: 'Beef Shawarma Wrap', price: 30, restaurant: 'Al-Maida' },
          'nuggets': { name: 'Chicken McNuggets', price: 20, restaurant: "McDonald's" },
          'mcnuggets': { name: 'Chicken McNuggets', price: 20, restaurant: "McDonald's" },
          'pepperoni pizza': { name: 'Pepperoni Pizza', price: 45, restaurant: 'Pizza Hut' },
          'margherita': { name: 'Margherita Pizza', price: 40, restaurant: 'Pizza Hut' },
          'biryani': { name: 'Chicken Biryani', price: 35, restaurant: 'Zafran' },
          'butter chicken': { name: 'Butter Chicken', price: 42, restaurant: 'Zafran' },
          'sushi': { name: 'Salmon Sushi Set', price: 55, restaurant: 'Sushi Art' },
          'burrito': { name: 'Chicken Burrito', price: 32, restaurant: 'Chipotle' }
        };
        
        const itemLower = itemText.toLowerCase();
        for (const [keyword, item] of Object.entries(foodDatabase)) {
          if (itemLower.includes(keyword) || keyword.includes(itemLower.split(' ')[0])) {
            foodSelection = item;
            console.log('✅ Matched from AI response:', item.name);
            break;
          }
        }
        
        // If no match in database, create generic item from AI response
        if (!foodSelection) {
          const priceMatch = reply.match(/(\d+)\s*QR/i);
          const restaurantMatch = reply.match(/from\s+([A-Za-z\s]+?)(?:\s+added|\s+has|\.|,)/i);
          foodSelection = {
            name: itemText.replace(/from\s+.+$/i, '').trim(),
            price: priceMatch ? parseInt(priceMatch[1]) : 30,
            restaurant: restaurantMatch ? restaurantMatch[1].trim() : 'Snoonu'
          };
          console.log('✅ Created item from AI response:', foodSelection.name, foodSelection.price);
        }
      }
    }
    
    // Build cart action based on detected intents
    // IMPORTANT: Partner items should NEVER be added to cart - only show partner link
    let action = null;
    
    // ONLY add to cart if NOT a partner routing scenario
    if (!partnerRouting) {
      // Priority 1: Food selection detected (user mentioned a specific food item)
      if (foodSelection) {
        action = {
          type: 'add_to_cart',
          items: [{
            id: `food_${Date.now()}`,
            name: foodSelection.name,
            price: foodSelection.price,
            originalPrice: foodSelection.originalPrice || null,
            discount: foodSelection.discount || null,
            restaurant: foodSelection.restaurant
          }]
        };
        console.log('🛒 Cart action created for food:', foodSelection.name, foodSelection.discount ? `(${foodSelection.discount})` : '');
      }
      // Priority 2: User's usual order
      else if (hasOrderIntent && context.recentOrders.length > 0) {
        const lastOrder = context.recentOrders[0];
        action = {
          type: 'add_to_cart',
          items: lastOrder.items.map((item, idx) => ({
            id: `usual_${idx}`,
            name: item,
            price: 35,
            restaurant: lastOrder.restaurant
          }))
        };
        console.log('🛒 Cart action created for usual order:', lastOrder.items);
      }
      
      // Checkout intent overrides cart actions
      if (hasCheckoutIntent) {
        action = { type: 'checkout' };
        console.log('🛒 Checkout action triggered');
      }
      
      // CART MODIFICATION: Detect remove/clear/change quantity intents
      const removeMatch = message.match(/(?:remove|delete|take out|get rid of)\s+(?:the\s+)?(.+?)(?:\s+from\s+(?:my\s+)?cart)?$/i);
      const clearCartMatch = message.match(/(?:clear|empty|remove all|delete all)\s+(?:my\s+)?cart/i);
      const changeQtyMatch = message.match(/(?:change|update|set|make it)\s+(?:the\s+)?(.+?)\s+(?:to\s+)?(\d+)/i) ||
                             message.match(/(?:i want|make it|change to)\s+(\d+)\s+(?:of\s+)?(.+)/i);
      
      if (clearCartMatch) {
        action = { type: 'clear_cart' };
        console.log('🗑️ Clear cart action triggered');
      } else if (removeMatch) {
        const itemName = removeMatch[1].trim();
        action = { type: 'remove_from_cart', itemName };
        console.log('🗑️ Remove from cart:', itemName);
      } else if (changeQtyMatch) {
        const qty = parseInt(changeQtyMatch[2] || changeQtyMatch[1]);
        const itemName = (changeQtyMatch[1] || changeQtyMatch[2]).replace(/\d+/g, '').trim();
        action = { type: 'update_quantity', itemName, quantity: qty };
        console.log('🔢 Update quantity:', itemName, 'to', qty);
      }
      
      // Also check AI response for cart modifications
      if (!action && reply) {
        if (reply.match(/(?:removed|deleted|taken out)\s+(?:the\s+)?(.+?)\s+from\s+(?:your\s+)?cart/i)) {
          const match = reply.match(/(?:removed|deleted|taken out)\s+(?:the\s+)?(.+?)\s+from\s+(?:your\s+)?cart/i);
          action = { type: 'remove_from_cart', itemName: match[1].trim() };
          console.log('🗑️ AI removed from cart:', match[1]);
        } else if (reply.match(/(?:cleared|emptied)\s+(?:your\s+)?cart/i)) {
          action = { type: 'clear_cart' };
          console.log('🗑️ AI cleared cart');
        } else if (reply.match(/(?:updated|changed)\s+(?:the\s+)?(.+?)\s+(?:quantity\s+)?to\s+(\d+)/i)) {
          const match = reply.match(/(?:updated|changed)\s+(?:the\s+)?(.+?)\s+(?:quantity\s+)?to\s+(\d+)/i);
          action = { type: 'update_quantity', itemName: match[1].trim(), quantity: parseInt(match[2]) };
          console.log('🔢 AI updated quantity:', match[1], 'to', match[2]);
        }
      }
    } else {
      console.log('🔗 Partner routing - NO cart action (redirect to partner page)');
    }

    res.json({
      success: true,
      message: reply,
      emotion,
      voiceMode: !!voiceMode,
      action, // Cart action for frontend to execute
      // Partner routing data - only present when item unavailable in Snoonu
      partnerRouting: partnerRouting ? {
        available: true,
        itemId: partnerRouting.itemId,
        itemName: partnerRouting.itemName,
        itemPrice: partnerRouting.itemPrice,
        vendor: partnerRouting.vendor,
        partnerLink: partnerRouting.partnerLink
      } : null,
      context: {
        timeOfDay: context.currentContext.timeOfDay,
        temperature: context.currentContext.temperature,
        dayOfWeek: context.currentContext.dayOfWeek
      },
      relationship: {
        trustLevel: updatedRelationship?.trust_level || 1,
        interactionCount: updatedRelationship?.interaction_count || 0,
        style: updatedRelationship?.communication_style || 'curious'
      }
    });
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ error: 'AI request failed', details: error.message });
  }
});

// Get proactive suggestion - AI speaks first
router.get('/suggest/:userId', async (req, res) => {
  const userId = parseInt(req.params.userId);
  const context = buildUserContext(userId);
  
  if (!context) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Determine the best trigger based on current context
  const { hour, dayOfWeek, isFriday, temperature } = context.currentContext;
  let triggerType = 'general';
  let triggerReason = '';

  // Check triggers
  if (isFriday && hour >= 17 && hour <= 20) {
    triggerType = 'friday_family';
    triggerReason = "It's Friday evening - family dinner time";
  } else if (dayOfWeek === 'Sunday' && hour >= 9 && hour <= 12) {
    triggerType = 'sunday_grocery';
    triggerReason = "It's Sunday morning - your usual grocery day";
  } else if (hour >= 12 && hour <= 14) {
    triggerType = 'lunch_time';
    triggerReason = "It's almost your usual lunch time";
  } else if (temperature >= 35) {
    triggerType = 'hot_weather';
    triggerReason = `It's ${temperature}°C outside - staying cool?`;
  } else if (hour >= 21) {
    triggerType = 'late_night';
    triggerReason = "Late night craving?";
  }

  try {
    const prompt = `You are proactively reaching out to ${context.user.name}. 

TRIGGER: ${triggerType}
REASON: ${triggerReason}
TIME: ${context.currentContext.time} (${context.currentContext.timeOfDay})
DAY: ${dayOfWeek}

Based on their patterns and the current trigger, generate a PROACTIVE message that:
1. Briefly explains WHY you're reaching out (1 sentence)
2. Offers a READY-TO-CONFIRM suggestion with specific items and prices
3. Makes it easy to say yes with minimal effort

${isFriday ? `Remember: Friday is family dinner day. Include food for: ${context.family.map(f => f.name).join(', ')}` : ''}
${triggerType === 'lunch_time' ? `Their usual lunch is around ${context.preferences.usual_lunch_time}. Favorite spots: ${context.preferences.favorite_restaurants}` : ''}

Be concise but warm. This should feel helpful, not salesy.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: getSystemPrompt(context) },
        { role: 'user', content: prompt }
      ],
      temperature: 0.8,
      max_tokens: 300
    });

    res.json({
      success: true,
      suggestion: completion.choices[0].message.content,
      trigger: {
        type: triggerType,
        reason: triggerReason,
        context: context.currentContext
      },
      relationship: {
        trustLevel: context.relationship.trustLevel,
        style: context.relationship.style
      }
    });
  } catch (error) {
    console.error('Suggestion Error:', error);
    res.status(500).json({ error: 'Failed to generate suggestion' });
  }
});

// Get smart order suggestion for family
router.get('/family-order/:userId', async (req, res) => {
  const userId = parseInt(req.params.userId);
  const context = buildUserContext(userId);
  
  if (!context) {
    return res.status(404).json({ error: 'User not found' });
  }

  try {
    const prompt = `Create a family dinner order for ${context.user.name}'s family of ${context.family.length + 1} people:

Family members:
${context.family.map(f => `- ${f.name} (${f.age}yo): ${f.dietary ? `Dietary: ${f.dietary}, ` : ''}Likes: ${f.likes || 'various'}`).join('\n')}

Suggest a complete family meal bundle with:
1. Specific dishes for each family member
2. Shared sides
3. Drinks for everyone
4. Estimated total price in QR

Format as a structured order suggestion.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: getSystemPrompt(context) },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 400
    });

    res.json({
      success: true,
      familyOrder: completion.choices[0].message.content,
      familySize: context.family.length + 1
    });
  } catch (error) {
    console.error('Family Order Error:', error);
    res.status(500).json({ error: 'Failed to generate family order' });
  }
});

// Get smart order suggestion for team
router.get('/team-order/:userId', async (req, res) => {
  const userId = parseInt(req.params.userId);
  const context = buildUserContext(userId);
  
  if (!context) {
    return res.status(404).json({ error: 'User not found' });
  }

  const vegetarians = context.team.filter(t => t.dietary?.includes('Vegetarian')).length;
  const glutenFree = context.team.filter(t => t.dietary?.includes('Gluten-free')).length;

  try {
    const prompt = `Create a team lunch order for ${context.team.length + 1} people:

Team dietary needs:
- ${vegetarians} vegetarians
- ${glutenFree} gluten-free
- ${context.team.length + 1 - vegetarians - glutenFree} regular

Suggest a team lunch bundle with:
1. Appropriate meals for dietary restrictions
2. Variety of options
3. Budget around 200 QR total
4. Easy to distribute

Format as a structured team order.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: getSystemPrompt(context) },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 400
    });

    res.json({
      success: true,
      teamOrder: completion.choices[0].message.content,
      teamSize: context.team.length + 1,
      dietaryBreakdown: { vegetarians, glutenFree, regular: context.team.length + 1 - vegetarians - glutenFree }
    });
  } catch (error) {
    console.error('Team Order Error:', error);
    res.status(500).json({ error: 'Failed to generate team order' });
  }
});

// Search restaurants and menu items
router.get('/search', (req, res) => {
  const { q } = req.query;
  
  if (!q) {
    return res.json({ restaurants: RESTAURANTS, items: getPopularItems() });
  }

  const query = q.toLowerCase();
  
  // Search restaurants
  const matchingRestaurants = RESTAURANTS.filter(r => 
    r.name.toLowerCase().includes(query) || 
    r.cuisine.toLowerCase().includes(query)
  );
  
  // Search menu items
  const matchingItems = searchMenuItems(query);
  
  res.json({
    restaurants: matchingRestaurants,
    items: matchingItems,
    query: q
  });
});

// Get restaurant details with menu
router.get('/restaurant/:id', (req, res) => {
  const restaurant = RESTAURANTS.find(r => r.id === req.params.id);
  
  if (!restaurant) {
    return res.status(404).json({ error: 'Restaurant not found' });
  }
  
  res.json(restaurant);
});

// One-click order - Generate a ready-to-confirm order
router.post('/quick-order', async (req, res) => {
  const { userId, orderType } = req.body;
  
  const context = buildUserContext(userId);
  if (!context) {
    return res.status(404).json({ error: 'User not found' });
  }

  try {
    let orderItems = [];
    let restaurant = null;
    let totalPrice = 0;
    
    // Build order based on type and user preferences
    if (orderType === 'usual_lunch') {
      // Use user's favorite restaurants and past orders
      const favoriteRestaurant = findRestaurant(context.preferences.favorite_restaurants?.split(',')[0] || 'McDonald\'s');
      if (favoriteRestaurant) {
        restaurant = favoriteRestaurant;
        const popularItem = favoriteRestaurant.menu.find(m => m.popular) || favoriteRestaurant.menu[0];
        orderItems.push({ ...popularItem, quantity: 1 });
        totalPrice = popularItem.price;
      }
    } else if (orderType === 'family_dinner') {
      // Build family order using family data
      restaurant = findRestaurant('Pizza Hut') || RESTAURANTS[2];
      
      // Add items for each family member
      context.family.forEach(member => {
        if (member.age < 12) {
          // Kids menu
          const kidItem = restaurant.menu.find(m => m.category === 'Kids' || m.name.includes('Medium')) || restaurant.menu[0];
          orderItems.push({ ...kidItem, quantity: 1, forMember: member.name });
        } else {
          const adultItem = restaurant.menu.find(m => m.popular) || restaurant.menu[0];
          orderItems.push({ ...adultItem, quantity: 1, forMember: member.name });
        }
      });
      
      // Add main dish for user
      const mainDish = restaurant.menu.find(m => m.category === 'Deals' || m.popular) || restaurant.menu[0];
      orderItems.push({ ...mainDish, quantity: 1, forMember: context.user.name });
      
      totalPrice = orderItems.reduce((sum, item) => sum + item.price, 0);
    } else if (orderType === 'team_lunch') {
      // Build team order
      restaurant = findRestaurant('Karah Mymes') || RESTAURANTS[3];
      const teamSize = context.team.length + 1;
      
      // Add variety for team
      const vegetarians = context.team.filter(t => t.dietary_restrictions?.includes('Vegetarian'));
      const regularMembers = teamSize - vegetarians.length;
      
      // Vegetarian options
      if (vegetarians.length > 0) {
        const vegItem = restaurant.menu.find(m => m.name.includes('Hummus') || m.name.includes('Salad'));
        if (vegItem) {
          orderItems.push({ ...vegItem, quantity: vegetarians.length, note: 'Vegetarian' });
        }
      }
      
      // Regular options
      const mainItem = restaurant.menu.find(m => m.popular) || restaurant.menu[0];
      orderItems.push({ ...mainItem, quantity: regularMembers });
      
      // Shared sides
      const sideItem = restaurant.menu.find(m => m.category === 'Appetizers' || m.category === 'Sides');
      if (sideItem) {
        orderItems.push({ ...sideItem, quantity: 2, note: 'Shared' });
      }
      
      totalPrice = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    } else {
      // Quick order - popular items
      restaurant = RESTAURANTS[0]; // McDonald's
      const quickItem = restaurant.menu.find(m => m.popular) || restaurant.menu[0];
      orderItems.push({ ...quickItem, quantity: 1 });
      totalPrice = quickItem.price;
    }

    res.json({
      success: true,
      order: {
        restaurant: {
          id: restaurant.id,
          name: restaurant.name,
          deliveryTime: restaurant.deliveryTime,
          deliveryFee: restaurant.deliveryFee
        },
        items: orderItems,
        subtotal: totalPrice,
        deliveryFee: restaurant.deliveryFee,
        total: totalPrice + restaurant.deliveryFee,
        estimatedDelivery: restaurant.deliveryTime
      },
      readyToConfirm: true,
      message: `I've prepared your ${orderType.replace('_', ' ')} order from ${restaurant.name}. Total: ${totalPrice + restaurant.deliveryFee} QR. Ready to confirm?`
    });
  } catch (error) {
    console.error('Quick Order Error:', error);
    res.status(500).json({ error: 'Failed to generate quick order' });
  }
});

// Smart bundling - Suggest additional items from other services
router.post('/smart-bundle', (req, res) => {
  const { userId, currentOrder } = req.body;
  
  const context = buildUserContext(userId);
  if (!context) {
    return res.status(404).json({ error: 'User not found' });
  }

  const bundles = [];
  
  // If ordering food, suggest drinks
  if (currentOrder?.type === 'food') {
    bundles.push({
      type: 'drinks',
      title: 'Add Drinks?',
      description: 'A driver is nearby! Bundle drinks and save on delivery.',
      items: [
        { name: 'Coca-Cola 6x330ml', price: 18, store: 'Carrefour' },
        { name: 'Water 12x500ml', price: 12, store: 'Carrefour' }
      ],
      savings: 5,
      message: 'Save 5 QR on delivery by bundling!'
    });
  }
  
  // If ordering in evening, suggest snacks
  const hour = new Date().getHours();
  if (hour >= 18 && hour <= 22) {
    bundles.push({
      type: 'snacks',
      title: 'Hosting Tonight?',
      description: 'Add party snacks to your order!',
      items: [
        { name: 'Chips Family Pack', price: 25, store: 'Carrefour' },
        { name: 'Mixed Nuts 500g', price: 35, store: 'Carrefour' }
      ],
      savings: 5,
      message: 'Same delivery, more value!'
    });
  }
  
  // Weekly grocery reminder
  const dayOfWeek = new Date().getDay();
  if (dayOfWeek === 6 || dayOfWeek === 0) { // Weekend
    bundles.push({
      type: 'groceries',
      title: 'Weekly Groceries?',
      description: 'You usually stock up on weekends. Need anything?',
      items: [
        { name: 'Fresh Milk 1L', price: 8, store: 'Carrefour' },
        { name: 'Eggs (12pc)', price: 15, store: 'Carrefour' },
        { name: 'Bread Loaf', price: 6, store: 'Carrefour' }
      ],
      savings: 8,
      message: 'Bundle groceries and save 8 QR on delivery!'
    });
  }

  res.json({
    success: true,
    bundles,
    hasSuggestions: bundles.length > 0
  });
});

export default router;
