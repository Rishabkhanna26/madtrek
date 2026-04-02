// Example: Replace with your actual DB logic
import { NextResponse } from 'next/server';

// Dummy DB function, replace with your DB query
async function getFaqsForTrek({ trekId, trekName }) {
  // Example: Replace with actual DB fetch
  const allFaqs = [
    { trekId: '1', trekName: 'Indrahar Pass Trek', faqs: [
      { question: 'What is the best time for Indrahar Pass Trek?', answer: 'May to October is best.' },
      { question: 'Is prior trekking experience required?', answer: 'Basic fitness is enough.' }
    ]},
    { trekId: '2', trekName: 'Triund Trek', faqs: [
      { question: 'How long is Triund Trek?', answer: 'About 9 km one way.' }
    ]}
  ];
  if (trekId) {
    const found = allFaqs.find(f => f.trekId === trekId);
    return found ? found.faqs : [];
  }
  if (trekName) {
    const found = allFaqs.find(f => f.trekName === trekName);
    return found ? found.faqs : [];
  }
  return [];
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const trekId = searchParams.get('trekId');
  const trekName = searchParams.get('trekName');
  const faqs = await getFaqsForTrek({ trekId, trekName });
  return NextResponse.json({ faqs });
}
