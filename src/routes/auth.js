import express from 'express';
import prisma from '../prisma.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'SECRET';

// EMAIL PASS SIGNUP

router.post(
    '/signup',
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
        
        const { email, password, name } = req.body
        const existingUser = await prisma.user.findUnique({ where: { email } })
        
        if (existingUser) return res.status(400).json({ error: 'User already exists' })
        
        const hashed = await bcrypt.hash(password, 10)
        const user = await prisma.user.create({
            data: {email, password: hashed, name}
        })
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })
        res.json({token, user})
    }
)

// EMAIL PASS LOGIN
router.post(
  '/login',
  body('email').isEmail(),
  body('password').exists(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.password) return res.status(400).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  }
);

// CLERK USER LOGIN

router.post('/clerk', async (req, res) => {
    const { clerkUserId, email, name, avatarUrl } = req.body;

    let user = await prisma.user.findUnique({ where: { email } })
    
    if (!user) {
        user = await prisma.user.create({
            data: {email, name, avatarUrl}
        })
    }
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user })
})

export default router