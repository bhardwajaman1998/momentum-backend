import express from 'express'
import prisma from '../prisma.js'

const router = express.router

router.post('/', async (req, res) => {
    const { title, description, frequency, userId } = req.body
    const habit = await prisma.habit.create({
        data: {title, description, frequency, userId: Number(userId)}
    })
    res.json(habit)
})

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  const habits = await prisma.habit.findMany({
    where: { userId: Number(userId) },
    include: { completions: true }
  });
  res.json(habits);
});

// mark habit as completed
router.post('/:habitId/complete', async (req, res) => {
  const { habitId } = req.params;
  const completion = await prisma.completion.create({
    data: { habitId: Number(habitId) }
  });
  res.json(completion);
});


export default router;