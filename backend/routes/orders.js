import express from 'express';
import { db, getOrderHistory } from '../database.js';

const router = express.Router();

// Get order history
router.get('/:userId/history', (req, res) => {
  const userId = parseInt(req.params.userId);
  const limit = parseInt(req.query.limit) || 10;
  const orders = getOrderHistory(userId, limit);
  
  res.json(orders.map(o => ({
    id: o.id,
    items: JSON.parse(o.items),
    total: o.total,
    restaurant: o.restaurant,
    orderType: o.order_type,
    dayOfWeek: o.day_of_week,
    timeOfDay: o.time_of_day,
    createdAt: o.created_at
  })));
});

// Create new order
router.post('/', (req, res) => {
  const { userId, items, total, restaurant, orderType } = req.body;
  
  if (!userId || !items || !total) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const now = new Date();
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = days[now.getDay()];
  const timeOfDay = now.toTimeString().slice(0, 5);

  try {
    const result = db.prepare(`
      INSERT INTO orders (user_id, items, total, restaurant, order_type, day_of_week, time_of_day) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(userId, JSON.stringify(items), total, restaurant, orderType, dayOfWeek, timeOfDay);

    res.json({
      success: true,
      orderId: result.lastInsertRowid,
      message: 'Order placed successfully'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order' });
  }
});

export default router;
