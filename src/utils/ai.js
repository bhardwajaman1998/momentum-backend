import prisma from '../prisma.js';
// import your AI SDK (OpenAI, etc.)

export const generateAIInsight = async (userId, entryId, content) => {
  // Example pseudo-AI logic
  // Replace with real AI call

  const sentiment = content.includes('happy') ? 'positive' : 'neutral';
  const moodPattern = `Based on your last entries, your mornings are calmer than evenings.`;
  const prediction = `Risk of burnout in 3 days.`;

  const aiTitle = 'Mood Reflection & Prediction';
  const aiContent = `${moodPattern} ${prediction} Snippet: "${content.substring(0, 100)}..."`;

  const insight = await prisma.aiInsight.create({
    data: { userId, title: aiTitle, content: aiContent, journalEntryId: entryId },
  });

  return insight;
};
