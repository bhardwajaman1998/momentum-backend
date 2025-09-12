import express from 'express'
import prisma from '../prisma.js'
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

//create User
router.post('/', async (req, res) => {
    const { email, name, avatarUrl } = req.body
    const user = await prisma.user.create({
        data: { email, name, avatarUrl }
    });
    res.json(user)
})

//get user by id
router.post('/:id', async (req, res) => {
    const { id } = req.params
    const user = await prisma.user.findUnique({
        where: { id: Number(id) },
        include: { journalEntries: true, aiInsights: true }
    });
    res.json(user)
})

// update user preferences
router.patch('/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const { name, avatarUrl, darkMode } = req.body;
  const user = await prisma.user.update({
    where: { id: Number(id) },
    data: { name, avatarUrl, darkMode }
  });
  res.json(user);
});

export default router;