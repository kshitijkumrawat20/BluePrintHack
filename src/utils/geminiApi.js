import { GoogleGenAI } from '@google/genai';

// In Vite, environment variables from .env must be prefixed with VITE_ to be exposed to the client.
// Since you added GEMINI_API_KEY in .env, I'll access it via import.meta.env.VITE_GEMINI_API_KEY
// Please ensure you rename GEMINI_API_KEY to VITE_GEMINI_API_KEY in your .env file.
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.GEMINI_API_KEY;

export const generateQuiz = async (topicOrNotes, numQuestions, weakConcepts = []) => {
  if (!API_KEY) {
    throw new Error("Missing Gemini API Key. Please add VITE_GEMINI_API_KEY to your .env file.");
  }

  const ai = new GoogleGenAI({
    apiKey: API_KEY,
  });

  let prompt = `You are a quiz generator. Given a topic or notes, generate exactly ${numQuestions} multiple choice questions. Each question must have 4 options (A, B, C, D) and one correct answer. Return ONLY a JSON array. No explanation, no markdown. Format:
[{"id":1,"question":"...","options":{"A":"...","B":"...","C":"...","D":"..."},"correct":"A","concept":"one or two word concept tag"}]

Topic or Notes: ${topicOrNotes}`;

  if (weakConcepts && weakConcepts.length > 0) {
    prompt += `\nFocus heavily on these weak concepts: ${weakConcepts.join(', ')}. Generate ${numQuestions} questions, with at least 70% of questions targeting these concepts.`;
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite',
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }]
      }
    ],
  });

  const text = response.text;
  
  try {
    const rawMatch = text.match(/\[.*\]/s);
    if(rawMatch) {
      return JSON.parse(rawMatch[0]);
    }
    return JSON.parse(text);
  } catch (err) {
    throw new Error("Failed to parse Gemini response into JSON array.");
  }
};

export const generateCoaching = async (topic, sessionResults, history) => {
  if (!API_KEY) {
    throw new Error("Missing Gemini API Key. Please add VITE_GEMINI_API_KEY to your .env file.");
  }

  const ai = new GoogleGenAI({
    apiKey: API_KEY,
  });

  const prompt = `You are an expert AI Learning Coach. Analyze this student's quiz performance and provide a structured JSON response. Do not use Markdown formatting for the root JSON.
  
Topic: ${topic}
Current Quiz Results: ${JSON.stringify(sessionResults.map(r => ({ concept: r.concept, correct: r.isCorrect })))}
Overall Session History: ${JSON.stringify(history)}

Provide a strict JSON object with this exact schema:
{
  "strongestConcepts": [
    { "concept": "Name", "accuracy": 90 }
  ],
  "weakestConcepts": [
    { "concept": "Name", "recommendation": "Specific advice to improve this concept..." }
  ],
  "personalizedAdvice": [
    "Advice point 1",
    "Advice point 2"
  ],
  "masteryLevel": "Beginner|Intermediate|Advanced|Mastery Achieved",
  "confidenceInsights": [
    "Insight 1",
    "Insight 2"
  ]
}

Return ONLY the raw JSON object, no explanation.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite', // Changed back to flash-lite as specified in original snippet
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  });

  const text = response.text;
  
  try {
    const rawMatch = text.match(/\{[\s\S]*\}/);
    if(rawMatch) {
      return JSON.parse(rawMatch[0]);
    }
    return JSON.parse(text);
  } catch (err) {
    console.error("Coach parsing error:", err, text);
    throw new Error("Failed to parse AI Coach response.");
  }
};

export const generateExplanation = async (questionData, wrongAnswerText, correctAnswerText, mode) => {
  if (!API_KEY) {
    throw new Error("Missing Gemini API Key. Please add VITE_GEMINI_API_KEY to your .env file.");
  }

  const ai = new GoogleGenAI({
    apiKey: API_KEY,
  });

  let styleInstruction = "";
  if (mode === "simply") {
    styleInstruction = "Explain the correct answer concisely and simply.";
  } else if (mode === "beginner") {
    styleInstruction = "Teach this concept step-by-step like the student is a complete beginner. Break down the core logic.";
  } else if (mode === "analogy") {
    styleInstruction = "Provide a clever, relatable real-life analogy to explain why the correct answer makes sense and help it stick in their memory.";
  }

  const prompt = `You are a highly intelligent, supportive AI teaching assistant. A student got a multiple choice question wrong.

Question: ${questionData.question}
Student's Wrong Answer: ${wrongAnswerText}
Correct Answer: ${correctAnswerText}
Target Concept: ${questionData.concept}

Task: ${styleInstruction}
Be conversational, encouraging, and highly educational. Output ONLY the raw text response without any markdown wrapping (no \`\`\`).`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite',
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  });

  return response.text;
};
