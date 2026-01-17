import express from 'express';
import { getUserById, getFamilyMembers, getTeamMembers, getUserPreferences, getBehavioralPatterns, getOrderHistory, getRelationshipState } from '../database.js';

const router = express.Router();

// In-memory storage for user memories (in production, this would be in the database)
const userMemoriesStore = {};

// Get user profile with all data
router.get('/:id/profile', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = getUserById(userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const preferences = getUserPreferences(userId);
  const patterns = getBehavioralPatterns(userId);

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location,
    preferences,
    patterns: patterns.map(p => ({
      type: p.pattern_type,
      data: JSON.parse(p.pattern_data),
      confidence: p.confidence
    }))
  });
});

// Get family members
router.get('/:id/family', (req, res) => {
  const userId = parseInt(req.params.id);
  const family = getFamilyMembers(userId);
  
  res.json(family.map(m => ({
    id: m.id,
    name: m.name,
    age: m.age,
    dietaryRestrictions: m.dietary_restrictions,
    preferences: m.preferences
  })));
});

// Get team members
router.get('/:id/team', (req, res) => {
  const userId = parseInt(req.params.id);
  const team = getTeamMembers(userId);
  
  res.json(team.map(m => ({
    id: m.id,
    name: m.name,
    dietaryRestrictions: m.dietary_restrictions
  })));
});

// Get behavioral patterns
router.get('/:id/patterns', (req, res) => {
  const userId = parseInt(req.params.id);
  const patterns = getBehavioralPatterns(userId);
  
  res.json(patterns.map(p => ({
    type: p.pattern_type,
    data: JSON.parse(p.pattern_data),
    confidence: p.confidence,
    lastUpdated: p.last_updated
  })));
});

// Get full context for AI panel (family + team + preferences)
router.get('/:id/context', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = getUserById(userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const family = getFamilyMembers(userId);
  const team = getTeamMembers(userId);
  const preferences = getUserPreferences(userId);

  res.json({
    family: family.map(m => ({
      name: m.name,
      age: m.age,
      dietary_restrictions: m.dietary_restrictions,
      preferences: m.preferences
    })),
    team: team.map(m => ({
      name: m.name,
      dietary_restrictions: m.dietary_restrictions
    })),
    preferences
  });
});

// Get user memories - what AI remembers about the user
router.get('/:id/memories', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = getUserById(userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // ALWAYS rebuild memories from database to get latest orders/preferences
  // Don't use cache - we want fresh data every time
  const preferences = getUserPreferences(userId);
  const family = getFamilyMembers(userId);
  const team = getTeamMembers(userId);
  const orders = getOrderHistory(userId, 10);
  const relationship = getRelationshipState(userId);

  const memories = [];
  let memoryId = 1;

  // Add preference memories
  if (preferences?.favorite_cuisine) {
    memories.push({ id: memoryId++, type: 'preference', text: `Loves ${preferences.favorite_cuisine} cuisine`, editable: true });
  }
  if (preferences?.favorite_restaurants) {
    memories.push({ id: memoryId++, type: 'preference', text: `Favorite restaurants: ${preferences.favorite_restaurants}`, editable: true });
  }
  if (preferences?.usual_lunch_time) {
    memories.push({ id: memoryId++, type: 'time', text: `Usually orders lunch around ${preferences.usual_lunch_time}`, editable: true });
  }

  // Add order pattern memories
  if (orders.length > 0) {
    const lastOrder = orders[0];
    const items = JSON.parse(lastOrder.items);
    memories.push({ id: memoryId++, type: 'order', text: `Last ordered: ${items.join(', ')} from ${lastOrder.restaurant}`, editable: true });
    
    // Check for patterns
    const fridayOrders = orders.filter(o => o.day_of_week === 'Friday');
    if (fridayOrders.length >= 2) {
      memories.push({ id: memoryId++, type: 'pattern', text: `Orders family dinner on Fridays`, editable: true });
    }
  }

  // Add family memories
  if (family.length > 0) {
    memories.push({ id: memoryId++, type: 'family', text: `Has ${family.length} family members: ${family.map(f => f.name).join(', ')}`, editable: true });
    family.forEach(f => {
      if (f.preferences) {
        memories.push({ id: memoryId++, type: 'family', text: `${f.name} loves ${f.preferences}`, editable: true });
      }
      if (f.dietary_restrictions) {
        memories.push({ id: memoryId++, type: 'family', text: `${f.name} is ${f.dietary_restrictions}`, editable: true });
      }
    });
  }

  // Add team memories
  if (team.length > 0) {
    memories.push({ id: memoryId++, type: 'team', text: `Has ${team.length} team members for group orders`, editable: true });
    const vegetarians = team.filter(t => t.dietary_restrictions?.includes('Vegetarian'));
    if (vegetarians.length > 0) {
      memories.push({ id: memoryId++, type: 'team', text: `${vegetarians.map(v => v.name).join(', ')} ${vegetarians.length > 1 ? 'are' : 'is'} vegetarian`, editable: true });
    }
  }

  // Add relationship memories
  if (relationship?.comfort_foods) {
    memories.push({ id: memoryId++, type: 'preference', text: `Comfort foods: ${relationship.comfort_foods}`, editable: true });
  }

  // No caching - always return fresh data from database
  res.json({ memories });
});

// Delete a specific memory
router.delete('/:id/memories/:memoryId', (req, res) => {
  const userId = parseInt(req.params.id);
  const memoryId = parseInt(req.params.memoryId);

  if (userMemoriesStore[userId]) {
    userMemoriesStore[userId] = userMemoriesStore[userId].filter(m => m.id !== memoryId);
  }

  res.json({ success: true });
});

export default router;
