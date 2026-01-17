import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase, db } from './database.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import ordersRoutes from './routes/orders.js';
import aiRoutes from './routes/ai.js';
import dispatchRoutes from './routes/dispatch.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/dispatch', dispatchRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Snoonu Memory AI Backend is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Snoonu Backend running on http://localhost:${PORT}`);
  console.log(`📊 Database initialized`);
  console.log(`🤖 AI powered by OpenAI ${process.env.OPENAI_MODEL}`);
});
