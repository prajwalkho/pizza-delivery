import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import cron from 'node-cron';
import rateLimit from 'express-rate-limit';
import User from './models/User.js';
import Inventory, { catalog } from './models/Inventory.js';
import authRoutes from './routes/auth.js';
import storeRoutes from './routes/store.js';
import { sendEmail } from './services.js';

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 }), authRoutes);
app.use('/api', storeRoutes);
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use((err, _req, res, _next) => { console.error(err); res.status(err.status || 500).json({ message: err.status ? err.message : 'Something went wrong. Please try again.' }); });

async function seed() {
  for (const [category, entries] of Object.entries(catalog)) for (const item of entries) await Inventory.updateOne({ category, name: item.name }, { $setOnInsert: { ...item, category, stock: 100 } }, { upsert: true });
  const email = process.env.ADMIN_EMAIL || 'admin@pizzaria.local';
  if (!await User.exists({ role: 'admin' })) await User.create({ name: 'Pizzaria Admin', email, password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'ChangeMe123!', 12), role: 'admin', verified: true });
}

cron.schedule('0 9 * * *', async () => {
  try {
    const threshold = Number(process.env.STOCK_ALERT_THRESHOLD || 20);
    const low = await Inventory.find({ stock: { $lt: threshold } });
    const recipient = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL;
    if (low.length && recipient) await sendEmail(recipient, 'Pizzaria low stock alert', `<h2>Items below ${threshold} units</h2><ul>${low.map(i => `<li>${i.name} (${i.category}): ${i.stock} left</li>`).join('')}</ul>`);
  } catch (e) { console.error('Scheduled stock check failed:', e.message); }
});

const port = Number(process.env.PORT || 5000);
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pizzaria')
  .then(seed)
  .then(() => app.listen(port, () => console.log(`Pizzaria API running at http://localhost:${port}`)))
  .catch(error => { console.error('Could not connect to MongoDB:', error.message); process.exit(1); });
