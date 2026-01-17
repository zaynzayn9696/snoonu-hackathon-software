import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getUserByEmail, getRelationshipState, createUser } from '../database.js';

const router = express.Router();

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const user = getUserByEmail(email);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const validPassword = bcrypt.compareSync(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = generateToken(user);
  const relationship = getRelationshipState(user.id);

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      location: user.location
    },
    relationship: relationship ? {
      trustLevel: relationship.trust_level,
      interactionCount: relationship.interaction_count,
      orderCount: relationship.order_count,
      communicationStyle: relationship.communication_style
    } : null
  });
});

// Register
router.post('/register', (req, res) => {
  const { name, email, password, phone } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = getUserByEmail(email);
  if (existing) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  try {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const userId = createUser(name, email, hashedPassword, phone);
    
    const user = { id: userId, email, name };
    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: {
        id: userId,
        name,
        email,
        phone
      },
      relationship: {
        trustLevel: 1,
        interactionCount: 0,
        orderCount: 0,
        communicationStyle: 'curious'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Verify token (for session persistence)
router.get('/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = getUserByEmail(decoded.email);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const relationship = getRelationshipState(user.id);

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        location: user.location
      },
      relationship: relationship ? {
        trustLevel: relationship.trust_level,
        interactionCount: relationship.interaction_count,
        orderCount: relationship.order_count,
        communicationStyle: relationship.communication_style
      } : null
    });
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
