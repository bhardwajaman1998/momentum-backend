import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import prisma from './prisma.js';
import habitRoutes from './routes/habits.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// test route

app.use('/api/habits', habitRoutes);

app.get('/', async (req, res) => {
  const users = await prisma.user.findMany();
  res.json({ message: 'Habit Tracker Backend 🚀', users });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
