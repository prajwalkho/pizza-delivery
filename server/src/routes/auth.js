import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendEmail } from '../services.js';
const router = Router();
const issue = user => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role, verified: user.verified });
router.post('/register', async (req, res, next) => { try {
  const { name, email, password } = req.body;
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || (password || '').length < 8) return res.status(400).json({ message: 'Enter your name, a valid email, and a password of at least 8 characters.' });
  if (await User.exists({ email: email.toLowerCase() })) return res.status(409).json({ message: 'An account already exists for this email.' });
  const verificationToken = crypto.randomBytes(24).toString('hex');
  const user = await User.create({ name: name.trim(), email, password: await bcrypt.hash(password, 12), verificationToken });
  const link = `${process.env.CLIENT_URL}/?verify=${verificationToken}`;
  const delivered = await sendEmail(user.email, 'Verify your Pizzaria email', `<p>Welcome, ${user.name}! <a href="${link}">Verify your email address</a></p>`);
  res.status(201).json({ message: delivered ? 'Account created. Check your email to verify it.' : 'Account created. Email is not configured; use the local demo verification link.', ...(!delivered && { demoVerificationUrl: link }) });
} catch (e) { next(e); } });
router.get('/verify/:token', async (req, res, next) => { try { const user = await User.findOneAndUpdate({ verificationToken: req.params.token }, { verified: true, $unset: { verificationToken: 1 } }, { new: true }); if (!user) return res.status(400).json({ message: 'That verification link is invalid or expired.' }); res.json({ message: 'Email verified. You can now sign in.' }); } catch (e) { next(e); } });
async function login(req, res, role) { const { email, password } = req.body; const user = await User.findOne({ email: (email || '').toLowerCase(), role }).select('+password'); if (!user || !await bcrypt.compare(password || '', user.password)) return res.status(401).json({ message: 'Email or password is incorrect.' }); if (role === 'user' && !user.verified) return res.status(403).json({ message: 'Please verify your email before signing in.' }); return res.json({ token: issue(user), user: publicUser(user) }); }
router.post('/login', async (req, res, next) => { try { await login(req, res, 'user'); } catch (e) { next(e); } });
router.post('/admin/login', async (req, res, next) => { try { await login(req, res, 'admin'); } catch (e) { next(e); } });
router.post('/forgot-password', async (req, res, next) => { try { const user = await User.findOne({ email: (req.body.email || '').toLowerCase(), role: 'user' }); if (user) { user.resetToken = crypto.randomBytes(24).toString('hex'); user.resetExpires = Date.now() + 3600000; await user.save(); const url = `${process.env.CLIENT_URL}/?reset=${user.resetToken}`; const sent = await sendEmail(user.email, 'Reset your Pizzaria password', `<p><a href="${url}">Reset your password</a> (valid for one hour).</p>`); if (!sent) return res.json({ message: 'Email is not configured. Use the local demo reset link.', demoResetUrl: url }); } res.json({ message: 'If that account exists, a password reset link has been sent.' }); } catch (e) { next(e); } });
router.post('/reset-password/:token', async (req, res, next) => { try { if ((req.body.password || '').length < 8) return res.status(400).json({ message: 'Choose a password with at least 8 characters.' }); const user = await User.findOne({ resetToken: req.params.token, resetExpires: { $gt: Date.now() } }); if (!user) return res.status(400).json({ message: 'That reset link is invalid or expired.' }); user.password = await bcrypt.hash(req.body.password, 12); user.resetToken = undefined; user.resetExpires = undefined; await user.save(); res.json({ message: 'Password updated. You can now sign in.' }); } catch (e) { next(e); } });
export default router;
