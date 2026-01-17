import Database from 'better-sqlite3';
import { mkdirSync, existsSync } from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

// Ensure data directory exists
const dataDir = path.join(process.cwd(), 'data');
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

export const db = new Database(path.join(dataDir, 'snoonu.db'));

export function initDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT,
      location TEXT DEFAULT 'Doha, Qatar',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // User preferences
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      preference_key TEXT NOT NULL,
      preference_value TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Family members
  db.exec(`
    CREATE TABLE IF NOT EXISTS family_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      age INTEGER,
      dietary_restrictions TEXT,
      preferences TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Team members
  db.exec(`
    CREATE TABLE IF NOT EXISTS team_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      dietary_restrictions TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Orders
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      items TEXT NOT NULL,
      total REAL NOT NULL,
      restaurant TEXT,
      order_type TEXT,
      day_of_week TEXT,
      time_of_day TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Behavioral patterns
  db.exec(`
    CREATE TABLE IF NOT EXISTS behavioral_patterns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      pattern_type TEXT NOT NULL,
      pattern_data TEXT NOT NULL,
      confidence REAL DEFAULT 0.5,
      last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // AI conversations
  db.exec(`
    CREATE TABLE IF NOT EXISTS ai_conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      emotion TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Relationship state - tracks trust level and AI behavior
  db.exec(`
    CREATE TABLE IF NOT EXISTS relationship_state (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      trust_level INTEGER DEFAULT 1,
      interaction_count INTEGER DEFAULT 0,
      order_count INTEGER DEFAULT 0,
      last_interaction DATETIME,
      personality_notes TEXT,
      comfort_foods TEXT,
      stress_indicators TEXT,
      celebration_preferences TEXT,
      communication_style TEXT DEFAULT 'curious',
      proactive_enabled INTEGER DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Emotional memory - tracks user emotional states
  db.exec(`
    CREATE TABLE IF NOT EXISTS emotional_memory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      detected_emotion TEXT,
      context TEXT,
      response_given TEXT,
      was_helpful INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Proactive triggers - what triggers AI to speak first
  db.exec(`
    CREATE TABLE IF NOT EXISTS proactive_triggers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      trigger_type TEXT NOT NULL,
      trigger_data TEXT NOT NULL,
      confidence REAL DEFAULT 0.5,
      last_triggered DATETIME,
      success_rate REAL DEFAULT 0.5,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Insert demo user (Ahmed)
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get('ahmed@email.com');
  
  if (!existingUser) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password, phone, location) 
      VALUES (?, ?, ?, ?, ?)
    `);
    
    const hashedPassword = bcrypt.hashSync('demo123', 10);
    const result = insertUser.run('Ahmed', 'ahmed@email.com', hashedPassword, '+974 5555 1234', 'West Bay, Doha, Qatar');
    const userId = result.lastInsertRowid;

    // Add family members
    const insertFamily = db.prepare(`
      INSERT INTO family_members (user_id, name, age, dietary_restrictions, preferences) 
      VALUES (?, ?, ?, ?, ?)
    `);
    
    insertFamily.run(userId, 'Layla', 32, 'Vegetarian', 'Salads, Vegetarian dishes');
    insertFamily.run(userId, 'Omar', 8, 'No spicy', 'Chicken nuggets, Pizza');
    insertFamily.run(userId, 'Sara', 6, 'No spicy', 'Pasta, Ice cream');
    insertFamily.run(userId, 'Grandpa Khalid', 65, null, 'Kabab, Traditional dishes');

    // Add team members
    const insertTeam = db.prepare(`
      INSERT INTO team_members (user_id, name, dietary_restrictions) 
      VALUES (?, ?, ?)
    `);
    
    insertTeam.run(userId, 'Mohammed', 'Vegetarian');
    insertTeam.run(userId, 'Fatima', 'Vegetarian');
    insertTeam.run(userId, 'Hassan', 'Gluten-free');
    insertTeam.run(userId, 'Ali', null);
    insertTeam.run(userId, 'Noor', null);
    insertTeam.run(userId, 'Yusuf', null);
    insertTeam.run(userId, 'Maryam', null);

    // Add user preferences
    const insertPref = db.prepare(`
      INSERT INTO user_preferences (user_id, preference_key, preference_value) 
      VALUES (?, ?, ?)
    `);
    
    insertPref.run(userId, 'usual_lunch_time', '13:20');
    insertPref.run(userId, 'weekly_grocery_day', 'Sunday');
    insertPref.run(userId, 'favorite_restaurants', 'McDonald\'s,Karah Mymes,Starbucks');
    insertPref.run(userId, 'spice_tolerance', 'medium');
    insertPref.run(userId, 'budget_range', 'moderate');

    // Add behavioral patterns
    const insertPattern = db.prepare(`
      INSERT INTO behavioral_patterns (user_id, pattern_type, pattern_data, confidence) 
      VALUES (?, ?, ?, ?)
    `);
    
    insertPattern.run(userId, 'lunch_time', JSON.stringify({ time: '13:20', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] }), 0.85);
    insertPattern.run(userId, 'friday_dinner', JSON.stringify({ type: 'family', usual_order: 'Mixed grill platter' }), 0.9);
    insertPattern.run(userId, 'weekly_grocery', JSON.stringify({ day: 'Sunday', time: '10:00', items: ['milk', 'eggs', 'bread'] }), 0.8);
    insertPattern.run(userId, 'hot_weather', JSON.stringify({ threshold: 35, preference: 'cold drinks, light meals' }), 0.75);

    // Add sample orders
    const insertOrder = db.prepare(`
      INSERT INTO orders (user_id, items, total, restaurant, order_type, day_of_week, time_of_day) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    insertOrder.run(userId, JSON.stringify(['Big Mac Meal', 'McChicken', 'Large Fries']), 62, "McDonald's", 'lunch', 'Monday', '13:25');
    insertOrder.run(userId, JSON.stringify(['Family Biryani', 'Chicken Tikka', 'Naan']), 145, "Karah Mymes", 'dinner', 'Friday', '19:30');
    insertOrder.run(userId, JSON.stringify(['Caramel Macchiato', 'Croissant']), 42, "Starbucks", 'breakfast', 'Tuesday', '08:15');

    // Initialize relationship state for Ahmed (returning user with history)
    db.prepare(`
      INSERT INTO relationship_state (user_id, trust_level, interaction_count, order_count, personality_notes, comfort_foods, communication_style, proactive_enabled)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(userId, 3, 47, 23, 'Family-oriented, values efficiency, appreciates proactive suggestions', 'Biryani, Shawarma, Coffee', 'confident', 1);

    // Add proactive triggers for Ahmed
    const insertTrigger = db.prepare(`
      INSERT INTO proactive_triggers (user_id, trigger_type, trigger_data, confidence, success_rate)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertTrigger.run(userId, 'lunch_reminder', JSON.stringify({ time: '13:00', message: 'lunch_approaching' }), 0.9, 0.85);
    insertTrigger.run(userId, 'friday_family', JSON.stringify({ day: 'Friday', time: '18:00', type: 'family_dinner' }), 0.95, 0.92);
    insertTrigger.run(userId, 'sunday_grocery', JSON.stringify({ day: 'Sunday', time: '09:30', type: 'weekly_grocery' }), 0.88, 0.80);
    insertTrigger.run(userId, 'hot_weather', JSON.stringify({ temp_threshold: 35, type: 'cold_drinks' }), 0.75, 0.70);

    console.log('✅ Demo user Ahmed created with full profile and relationship state');
  }

  // Create test user (zaynzayn9696@gmail.com)
  const testUser = db.prepare('SELECT id FROM users WHERE email = ?').get('zaynzayn9696@gmail.com');
  
  if (!testUser) {
    const hashedTestPassword = bcrypt.hashSync('Sanandreas123$', 10);
    const testResult = db.prepare(`
      INSERT INTO users (name, email, password, phone, location) 
      VALUES (?, ?, ?, ?, ?)
    `).run('Zayn', 'zaynzayn9696@gmail.com', hashedTestPassword, '+974 5000 0000', 'The Pearl, Doha, Qatar');
    
    const testUserId = testResult.lastInsertRowid;

    // Initialize relationship state for test user (new user)
    db.prepare(`
      INSERT INTO relationship_state (user_id, trust_level, interaction_count, order_count, communication_style, proactive_enabled)
      VALUES (?, 1, 0, 0, 'curious', 1)
    `).run(testUserId);

    console.log('✅ Test user Zayn created (zaynzayn9696@gmail.com)');
  }

  // Create test user (test@test.com / 123123)
  const simpleTestUser = db.prepare('SELECT id FROM users WHERE email = ?').get('test@test.com');
  
  if (!simpleTestUser) {
    const hashedSimplePassword = bcrypt.hashSync('123123', 10);
    const simpleResult = db.prepare(`
      INSERT INTO users (name, email, password, phone, location) 
      VALUES (?, ?, ?, ?, ?)
    `).run('Test User', 'test@test.com', hashedSimplePassword, '+974 5555 5555', 'Lusail, Doha, Qatar');
    
    const simpleUserId = simpleResult.lastInsertRowid;

    // Initialize relationship state for simple test user
    db.prepare(`
      INSERT INTO relationship_state (user_id, trust_level, interaction_count, order_count, communication_style, proactive_enabled)
      VALUES (?, 1, 0, 0, 'curious', 1)
    `).run(simpleUserId);

    console.log('✅ Test user created (test@test.com / 123123)');
  }

  // Create Khalid test user (khalid@test.qa / demo123) - The demo persona
  const khalidUser = db.prepare('SELECT id FROM users WHERE email = ?').get('khalid@test.qa');
  
  if (!khalidUser) {
    const hashedKhalidPassword = bcrypt.hashSync('demo123', 10);
    const khalidResult = db.prepare(`
      INSERT INTO users (name, email, password, phone, location) 
      VALUES (?, ?, ?, ?, ?)
    `).run('Khalid', 'khalid@test.qa', hashedKhalidPassword, '+974 5500 1234', 'West Bay, Doha, Qatar');
    
    const khalidId = khalidResult.lastInsertRowid;

    // Add Khalid's family members
    const insertFamily = db.prepare(`
      INSERT INTO family_members (user_id, name, age, dietary_restrictions, preferences) 
      VALUES (?, ?, ?, ?, ?)
    `);
    
    insertFamily.run(khalidId, 'Noura', 32, 'Prefers light meals', 'Salads, Grilled fish, Smoothies');
    insertFamily.run(khalidId, 'Adam', 10, 'No spicy', 'Pizza, Chicken nuggets, Pasta');
    insertFamily.run(khalidId, 'Lina', 7, 'No spicy', 'Mac and cheese, Ice cream, Pancakes');

    // Add Khalid's team members (6 people, 2 vegetarians)
    const insertTeam = db.prepare(`
      INSERT INTO team_members (user_id, name, dietary_restrictions) 
      VALUES (?, ?, ?)
    `);
    
    insertTeam.run(khalidId, 'Sarah', 'Vegetarian');
    insertTeam.run(khalidId, 'Omar', 'Vegetarian');
    insertTeam.run(khalidId, 'Fahad', null);
    insertTeam.run(khalidId, 'Maha', null);
    insertTeam.run(khalidId, 'Yousef', null);

    // Add Khalid's preferences
    const insertPref = db.prepare(`
      INSERT INTO user_preferences (user_id, preference_key, preference_value) 
      VALUES (?, ?, ?)
    `);
    
    insertPref.run(khalidId, 'usual_lunch_time', '13:00');
    insertPref.run(khalidId, 'weekly_grocery_day', 'Saturday');
    insertPref.run(khalidId, 'favorite_restaurants', 'Karah Mymes,Starbucks,KFC');
    insertPref.run(khalidId, 'spice_tolerance', 'medium');
    insertPref.run(khalidId, 'budget_range', 'moderate (80-150 QR)');
    insertPref.run(khalidId, 'work_location', 'Lusail');
    insertPref.run(khalidId, 'home_location', 'West Bay');

    // Add behavioral patterns for Khalid
    const insertPattern = db.prepare(`
      INSERT INTO behavioral_patterns (user_id, pattern_type, pattern_data, confidence) 
      VALUES (?, ?, ?, ?)
    `);
    
    insertPattern.run(khalidId, 'team_lunch', JSON.stringify({ days: ['Tuesday', 'Thursday'], time: '13:00', size: 6, vegetarians: 2 }), 0.9);
    insertPattern.run(khalidId, 'friday_family', JSON.stringify({ type: 'family_dinner', kids_love: 'Pizza' }), 0.85);
    insertPattern.run(khalidId, 'weekend_grocery', JSON.stringify({ day: 'Saturday', for: 'hosting guests' }), 0.8);
    insertPattern.run(khalidId, 'sunday_brunch', JSON.stringify({ type: 'family_brunch', time: '10:00' }), 0.75);

    // Add RICH sample orders for Khalid - 25+ orders showing clear patterns
    const insertOrder = db.prepare(`
      INSERT INTO orders (user_id, items, total, restaurant, order_type, day_of_week, time_of_day) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    // FRIDAY FAMILY DINNER PATTERN (6 occurrences - STRONG pattern)
    insertOrder.run(khalidId, JSON.stringify(['Family Biryani Platter', 'Kids Meal - Nuggets', 'Kids Meal - Mac Cheese', 'Hummus', 'Lemon Mint x4']), 145, "Karah Mymes", 'dinner', 'Friday', '19:00');
    insertOrder.run(khalidId, JSON.stringify(['Chicken Biryani x2', 'Kids Pizza', 'Pasta for Kids', 'Fattoush', 'Soft Drinks']), 138, "Karah Mymes", 'dinner', 'Friday', '18:45');
    insertOrder.run(khalidId, JSON.stringify(['Family Biryani Platter', 'Chicken Nuggets', 'Cheesy Pasta', 'Garlic Bread', 'Juices']), 152, "Karah Mymes", 'dinner', 'Friday', '19:15');
    insertOrder.run(khalidId, JSON.stringify(['Mixed Grill Family', 'Kids Meal x2', 'Rice', 'Hummus', 'Drinks']), 165, "Karah Mymes", 'dinner', 'Friday', '18:30');
    insertOrder.run(khalidId, JSON.stringify(['Biryani Family Pack', 'Nuggets', 'Fries', 'Salad', 'Lemon Mint']), 140, "Karah Mymes", 'dinner', 'Friday', '19:00');
    insertOrder.run(khalidId, JSON.stringify(['Family Pizza Deal', 'Chicken Wings', 'Garlic Bread', 'Pepsi Family']), 120, "Pizza Hut", 'dinner', 'Friday', '19:30');

    // TUESDAY TEAM LUNCH PATTERN (5 occurrences - STRONG pattern)
    insertOrder.run(khalidId, JSON.stringify(['Chicken Shawarma x4', 'Falafel Wrap x2', 'Grilled Chicken Salad', 'Hummus', 'Soft Drinks x6']), 185, "Al Halwani", 'lunch', 'Tuesday', '13:00');
    insertOrder.run(khalidId, JSON.stringify(['Mixed Shawarma Platter', 'Vegetarian Platter x2', 'Tabbouleh', 'Drinks x6']), 195, "Al Halwani", 'lunch', 'Tuesday', '13:15');
    insertOrder.run(khalidId, JSON.stringify(['Team Meal Deal', 'Extra Falafel x2', 'Salads x2', 'Juices']), 175, "Al Halwani", 'lunch', 'Tuesday', '12:45');
    insertOrder.run(khalidId, JSON.stringify(['Shawarma Box x4', 'Veggie Wrap x2', 'Fattoush', 'Lemonade x6']), 190, "Al Halwani", 'lunch', 'Tuesday', '13:00');
    insertOrder.run(khalidId, JSON.stringify(['Grilled Chicken x4', 'Falafel Plate x2', 'Rice', 'Drinks']), 180, "Karah Mymes", 'lunch', 'Tuesday', '13:30');

    // THURSDAY TEAM LUNCH (3 occurrences)
    insertOrder.run(khalidId, JSON.stringify(['Burger Meal x4', 'Veggie Burger x2', 'Fries', 'Drinks']), 165, "McDonald's", 'lunch', 'Thursday', '13:00');
    insertOrder.run(khalidId, JSON.stringify(['McChicken x3', 'McVeggie x2', 'Big Mac', 'Fries x6', 'Drinks']), 155, "McDonald's", 'lunch', 'Thursday', '12:45');
    insertOrder.run(khalidId, JSON.stringify(['Chicken Meal x4', 'Salad x2', 'Nuggets', 'Drinks']), 170, "Jollibee", 'lunch', 'Thursday', '13:15');

    // MORNING COFFEE PATTERN (4 occurrences)
    insertOrder.run(khalidId, JSON.stringify(['Caramel Macchiato', 'Croissant']), 45, "Starbucks", 'breakfast', 'Wednesday', '08:30');
    insertOrder.run(khalidId, JSON.stringify(['Flat White', 'Chocolate Muffin']), 42, "Starbucks", 'breakfast', 'Monday', '08:15');
    insertOrder.run(khalidId, JSON.stringify(['Cappuccino', 'Almond Croissant']), 48, "Starbucks", 'breakfast', 'Sunday', '09:00');
    insertOrder.run(khalidId, JSON.stringify(['Iced Latte', 'Banana Bread']), 44, "Starbucks", 'breakfast', 'Thursday', '08:45');

    // SUNDAY BRUNCH PATTERN (3 occurrences)
    insertOrder.run(khalidId, JSON.stringify(['Pancakes', 'Eggs Benedict', 'Fresh Juice', 'Kids Pancakes x2']), 95, "Tea Time", 'breakfast', 'Sunday', '10:30');
    insertOrder.run(khalidId, JSON.stringify(['French Toast', 'Omelette', 'Smoothies x3', 'Waffles for Kids']), 88, "Tea Time", 'breakfast', 'Sunday', '10:15');
    insertOrder.run(khalidId, JSON.stringify(['Full Breakfast', 'Kids Breakfast x2', 'Coffee', 'Hot Chocolate x2']), 92, "Tea Time", 'breakfast', 'Sunday', '10:00');

    // LATE NIGHT CRAVINGS (2 occurrences)
    insertOrder.run(khalidId, JSON.stringify(['Chicken Bucket', 'Coleslaw', 'Pepsi']), 75, "KFC", 'dinner', 'Saturday', '22:30');
    insertOrder.run(khalidId, JSON.stringify(['Zinger Meal', 'Hot Wings', 'Mountain Dew']), 58, "KFC", 'dinner', 'Wednesday', '23:00');

    // Initialize relationship state for Khalid (returning user with rich history)
    db.prepare(`
      INSERT INTO relationship_state (user_id, trust_level, interaction_count, order_count, personality_notes, comfort_foods, communication_style, proactive_enabled)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(khalidId, 3, 45, 25, 'Project manager at tech company, values efficiency, family-oriented with wife Noura and kids Adam & Lina, health-conscious on weekdays but loves comfort food on weekends, hosts team lunches on Tuesdays/Thursdays, always orders for 6 people with 2 vegetarians', 'Biryani, Pizza, Shawarma, Coffee', 'confident', 1);

    // Add proactive triggers for Khalid
    const insertTrigger = db.prepare(`
      INSERT INTO proactive_triggers (user_id, trigger_type, trigger_data, confidence, success_rate)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertTrigger.run(khalidId, 'team_lunch_tuesday', JSON.stringify({ day: 'Tuesday', time: '12:30', message: 'Team lunch reminder' }), 0.9, 0.85);
    insertTrigger.run(khalidId, 'friday_family_dinner', JSON.stringify({ day: 'Friday', time: '18:00', type: 'family_dinner' }), 0.88, 0.80);

    console.log('✅ Demo user Khalid created (khalid@test.qa / demo123) with family & team');
  }

  // Create test2 user (test2@test.com / 123123) - Fresh new user for audit
  const test2User = db.prepare('SELECT id FROM users WHERE email = ?').get('test2@test.com');
  
  if (!test2User) {
    const hashedTest2Password = bcrypt.hashSync('123123', 10);
    const test2Result = db.prepare(`
      INSERT INTO users (name, email, password, phone, location) 
      VALUES (?, ?, ?, ?, ?)
    `).run('Test User', 'test2@test.com', hashedTest2Password, '+974 5555 0002', 'Pearl Qatar, Doha');
    
    const test2Id = test2Result.lastInsertRowid;

    // Initialize relationship state for test2 (brand new user)
    db.prepare(`
      INSERT INTO relationship_state (user_id, trust_level, interaction_count, order_count, personality_notes, comfort_foods, communication_style, proactive_enabled)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(test2Id, 1, 0, 0, 'New user, preferences unknown', '', 'curious', 1);

    console.log('✅ Test2 user created (test2@test.com / 123123)');
  }
}

// Helper functions
export function getUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

export function getUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

export function getFamilyMembers(userId) {
  return db.prepare('SELECT * FROM family_members WHERE user_id = ?').all(userId);
}

export function getTeamMembers(userId) {
  return db.prepare('SELECT * FROM team_members WHERE user_id = ?').all(userId);
}

export function getUserPreferences(userId) {
  const prefs = db.prepare('SELECT preference_key, preference_value FROM user_preferences WHERE user_id = ?').all(userId);
  return prefs.reduce((acc, p) => ({ ...acc, [p.preference_key]: p.preference_value }), {});
}

export function getBehavioralPatterns(userId) {
  return db.prepare('SELECT * FROM behavioral_patterns WHERE user_id = ?').all(userId);
}

export function getOrderHistory(userId, limit = 10) {
  return db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ?').all(userId, limit);
}

export function saveConversation(userId, role, content) {
  return db.prepare('INSERT INTO ai_conversations (user_id, role, content) VALUES (?, ?, ?)').run(userId, role, content);
}

export function getConversationHistory(userId, limit = 20) {
  return db.prepare('SELECT role, content FROM ai_conversations WHERE user_id = ? ORDER BY created_at DESC LIMIT ?').all(userId, limit).reverse();
}

// Relationship functions
export function getRelationshipState(userId) {
  return db.prepare('SELECT * FROM relationship_state WHERE user_id = ?').get(userId);
}

export function updateRelationshipState(userId, updates) {
  const current = getRelationshipState(userId);
  if (!current) {
    db.prepare(`
      INSERT INTO relationship_state (user_id, trust_level, interaction_count, order_count, communication_style)
      VALUES (?, 1, 1, 0, 'curious')
    `).run(userId);
    return getRelationshipState(userId);
  }
  
  const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
  const values = [...Object.values(updates), userId];
  db.prepare(`UPDATE relationship_state SET ${fields}, last_interaction = CURRENT_TIMESTAMP WHERE user_id = ?`).run(...values);
  return getRelationshipState(userId);
}

export function incrementInteraction(userId) {
  const state = getRelationshipState(userId);
  if (state) {
    const newCount = state.interaction_count + 1;
    let newTrustLevel = state.trust_level;
    let newStyle = state.communication_style;
    
    // Trust escalation logic
    if (newCount >= 50 && state.trust_level < 4) {
      newTrustLevel = 4;
      newStyle = 'assertive';
    } else if (newCount >= 20 && state.trust_level < 3) {
      newTrustLevel = 3;
      newStyle = 'confident';
    } else if (newCount >= 5 && state.trust_level < 2) {
      newTrustLevel = 2;
      newStyle = 'familiar';
    }
    
    db.prepare(`
      UPDATE relationship_state 
      SET interaction_count = ?, trust_level = ?, communication_style = ?, last_interaction = CURRENT_TIMESTAMP 
      WHERE user_id = ?
    `).run(newCount, newTrustLevel, newStyle, userId);
  }
}

export function getProactiveTriggers(userId) {
  return db.prepare('SELECT * FROM proactive_triggers WHERE user_id = ?').all(userId);
}

export function saveEmotionalMemory(userId, emotion, context, response) {
  return db.prepare(`
    INSERT INTO emotional_memory (user_id, detected_emotion, context, response_given)
    VALUES (?, ?, ?, ?)
  `).run(userId, emotion, context, response);
}

export function getEmotionalHistory(userId, limit = 10) {
  return db.prepare('SELECT * FROM emotional_memory WHERE user_id = ? ORDER BY created_at DESC LIMIT ?').all(userId, limit);
}

// Create new user with relationship state
export function createUser(name, email, hashedPassword, phone = null) {
  const result = db.prepare(`
    INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)
  `).run(name, email, hashedPassword, phone);
  
  const userId = result.lastInsertRowid;
  
  // Initialize relationship state for new user
  db.prepare(`
    INSERT INTO relationship_state (user_id, trust_level, interaction_count, order_count, communication_style, proactive_enabled)
    VALUES (?, 1, 0, 0, 'curious', 1)
  `).run(userId);
  
  return userId;
}
