import express from 'express';
import prisma from '../prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// -------------------- Fetch all AI insights --------------------
router.get('/', authenticate, async (req, res) => {
  try {
    const insights = await prisma.aiInsight.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' }, // latest first
    });
    res.json(insights);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch AI insights' });
  }
});

// -------------------- Generate AI insight for a journal entry --------------------
router.post('/generate', authenticate, async (req, res) => {
  try {
    const { journalEntryId, prompt } = req.body;

    // Fetch the journal entry
    const entry = await prisma.journalEntry.findUnique({
      where: { id: Number(journalEntryId) },
    });
    if (!entry) return res.status(404).json({ error: 'Entry not found' });

    // Generate AI insight (pseudo-code / placeholder)
    // Replace with actual AI call (OpenAI, etc.)
    const aiTitle = 'Your Mood Analysis';
    const aiContent = `AI Insight based on entry: "${entry.content.substring(0, 100)}..."`;

    // Save the insight
    const insight = await prisma.aiInsight.create({
      data: {
        userId: req.userId,
        title: aiTitle,
        content: aiContent,
      },
    });

    res.json(insight);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate AI insight' });
  }
});

export default router;
