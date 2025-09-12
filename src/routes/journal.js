import express from 'express';
import prisma from '../prisma.js';
import { calculateStreak } from '../utils/streak.js';
import { authenticate } from '../middleware/auth.js';
import { generateAIInsight } from '../utils/ai.js';

const router = express.Router();

// -------------------- Streak --------------------
router.get('/streak', authenticate, async (req, res) => {
  const entries = await prisma.journalEntry.findMany({
    where: { userId: req.userId },
    include: { completions: true },
  });

  const allCompletions = entries.flatMap(e => e.completions);
  const streak = calculateStreak(allCompletions);

  res.json({ streak });
});

// -------------------- Daily Mood --------------------
router.get('/mood/daily', authenticate, async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const entry = await prisma.journalEntry.findFirst({
    where: { userId: req.userId, createdAt: { gte: today, lt: tomorrow } },
  });

  if (!entry) return res.json({ mood: null, sentiment: null, content: null });

  res.json({ mood: entry.mood, sentiment: entry.sentiment, content: entry.content });
});

// -------------------- Weekly Mood --------------------
router.get('/mood/weekly', authenticate, async (req, res) => {
  const today = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 6);

  const entries = await prisma.journalEntry.findMany({
    where: { userId: req.userId, createdAt: { gte: weekAgo, lte: today } },
    orderBy: { createdAt: 'asc' },
  });

  const summary = entries.map(e => ({
    date: e.createdAt.toISOString().split('T')[0],
    mood: e.mood,
    sentiment: e.sentiment,
  }));

  res.json(summary);
});

// -------------------- Create Journal Entry --------------------
router.post('/', authenticate, async (req, res) => {
  const { content, mood, sentiment } = req.body;

  const entry = await prisma.journalEntry.create({
    data: { userId: req.userId, content, mood, sentiment },
  });

  // Generate AI insight asynchronously
  try {
    const aiInsight = await generateAIInsight(req.userId, entry.id, content);
    console.log('AI insight created:', aiInsight.id);
  } catch (err) {
    console.error('Failed to generate AI insight:', err);
  }

  res.json(entry);
});

// -------------------- Mark Entry as Completed --------------------
router.post('/:entryId/complete', authenticate, async (req, res) => {
  const { entryId } = req.params;
  const completion = await prisma.completion.create({
    data: { journalEntryId: Number(entryId) },
  });
  res.json(completion);
});

// -------------------- Get All Journal Entries --------------------
router.get('/', authenticate, async (req, res) => {
  const entries = await prisma.journalEntry.findMany({
    where: { userId: req.userId },
    include: { completions: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(entries);
});

export default router
