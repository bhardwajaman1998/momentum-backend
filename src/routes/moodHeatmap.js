import express from 'express';
import prisma from '../prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// GET /api/mood/heatmap?month=2025-09
router.get('/heatmap', authenticate, async (req, res) => {
  try {
    const { month } = req.query; // e.g., '2025-09'
    if (!month) return res.status(400).json({ error: 'Month query is required' });

    const [year, mon] = month.split('-').map(Number);
    const startDate = new Date(year, mon - 1, 1);
    const endDate = new Date(year, mon, 0, 23, 59, 59); // last day of month

    const entries = await prisma.journalEntry.findMany({
      where: {
        userId: req.userId,
        createdAt: { gte: startDate, lte: endDate },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Map each day to its mood
    const heatmap = entries.map((e) => ({
      date: e.createdAt.toISOString().split('T')[0],
      mood: e.mood,       // e.g., 'positive', 'neutral', 'negative'
      sentiment: e.sentiment,
      snippet: e.content.substring(0, 50),
    }));

    res.json(heatmap);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch mood heatmap' });
  }
});

export default router;
