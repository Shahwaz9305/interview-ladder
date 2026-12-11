import { GoogleGenAI } from '@google/genai';
import { auth } from '@/auth'
// first lines inside the POST/GET function:
const session = await auth()
if (!session?.user?.id) return Response.json({ error: 'unauthorized' }, { status: 401 })

const schema = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      question: { type: 'string' },
      answer: { type: 'string' },
      example: { type: 'string' },
    },
    required: ['question', 'answer', 'example'],
  },
};

export async function POST(request) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret || request.headers.get('x-admin-secret') !== secret) {
    return Response.json({ error: 'Not allowed' }, { status: 401 });
  }

  const { topic, level } = await request.json();
  const ai = new GoogleGenAI({});
  const result = await ai.interactions.create({
    model: process.env.GEMINI_MODEL,
    input: `Write 5 ${level} interview questions on ${topic}, each with a short answer and a real-life example.`,
    response_format: { type: 'text', mime_type: 'application/json', schema },
  });

  return Response.json(JSON.parse(result.output_text));
}