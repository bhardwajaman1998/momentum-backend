import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import prisma from './prisma.js';
import userRoutes from './routes/users.js';
import journalRoutes from './routes/journal.js'
import insightRoutes from './routes/insights.js'
import authRoutes from './routes/auth.js';
import moodHeatmapRoutes from './routes/moodHeatmap.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// test route

app.use('/api/users', userRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/insights', insightRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/mood', moodHeatmapRoutes);

app.get('/', async (req, res) => {
  const users = await prisma.user.findMany();
  res.json({ message: 'Habit Tracker Backend 🚀', users });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
