import { Question } from "@/types";

/**
 * AI Question Generation using OpenAI GPT-4 Mini
 * Generates MCQs from course material
 */

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export async function generateQuestionsFromContent(
  content: string,
  numberOfQuestions: number = 5,
  topic: string = "General Knowledge"
): Promise<Question[]> {
  try {
    if (!OPENAI_API_KEY) {
      throw new Error("OpenAI API key not configured");
    }

    const systemPrompt = `You are an expert educational content creator for Nigerian university and polytechnic students.
Generate high-quality multiple-choice questions based on the provided course material.
Each question should test understanding, not just memorization.
Format your response as a JSON array of questions.
For each question provide exactly one correct answer (A, B, C, or D) and a clear explanation.`;

    const userPrompt = `Generate exactly ${numberOfQuestions} multiple-choice questions from this course material about "${topic}".
The questions should be for Nigerian university/polytechnic students.
Vary the difficulty: some easy, some medium, some hard.

Course Material:
${content.substring(0, 4000)} ${content.length > 4000 ? "...[content truncated]" : ""}

Return a JSON array with this exact structure:
[
  {
    "question": "The question text?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "A",
    "explanation": "Why this is correct...",
    "difficulty": "medium",
    "topic": "${topic}"
  }
]`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || "OpenAI API error");
    }

    const data = await response.json();
    const content_text =
      data.choices[0]?.message?.content || "No content returned";

    // Parse JSON from response
    const jsonMatch = content_text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("Invalid JSON response from OpenAI");
    }

    const questions = JSON.parse(jsonMatch[0]);

    // Validate and format questions
    return questions.map((q: any, index: number) => ({
      id: `gen-${Date.now()}-${index}`,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      difficulty: q.difficulty || "medium",
      topic: q.topic || topic,
    }));
  } catch (error) {
    console.error("Error generating questions:", error);
    throw error;
  }
}

/**
 * Generate AI Summary from content
 */
export async function generateSummary(content: string): Promise<string> {
  try {
    if (!OPENAI_API_KEY) {
      throw new Error("OpenAI API key not configured");
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4-mini",
        messages: [
          {
            role: "system",
            content:
              "You are an expert at summarizing academic content for Nigerian students. Create clear, concise summaries.",
          },
          {
            role: "user",
            content: `Summarize this academic content in simple, clear points:\n\n${content.substring(0, 2000)}`,
          },
        ],
        temperature: 0.5,
        max_tokens: 1000,
      }),
    });

    const data = await response.json();
    return data.choices[0]?.message?.content || "Summary generation failed";
  } catch (error) {
    console.error("Error generating summary:", error);
    throw error;
  }
}

/**
 * Explain a complex concept
 */
export async function explainConcept(concept: string): Promise<string> {
  try {
    if (!OPENAI_API_KEY) {
      throw new Error("OpenAI API key not configured");
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4-mini",
        messages: [
          {
            role: "system",
            content:
              "You are an expert educator. Explain complex concepts in simple, understandable terms for Nigerian university students.",
          },
          {
            role: "user",
            content: `Explain this concept in simple terms: "${concept}"\n\nInclude:\n1. Simple definition\n2. Real-world example\n3. Why it matters`,
          },
        ],
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    const data = await response.json();
    return data.choices[0]?.message?.content || "Explanation generation failed";
  } catch (error) {
    console.error("Error explaining concept:", error);
    throw error;
  }
}

/**
 * Generate flashcards from content
 */
export async function generateFlashcards(
  content: string,
  count: number = 10
): Promise<Array<{ front: string; back: string }>> {
  try {
    if (!OPENAI_API_KEY) {
      throw new Error("OpenAI API key not configured");
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4-mini",
        messages: [
          {
            role: "system",
            content:
              "Generate study flashcards from academic content. Return as JSON array.",
          },
          {
            role: "user",
            content: `Create ${count} flashcards (question-answer pairs) from this content:\n\n${content.substring(0, 2000)}\n\nReturn as JSON: [{"front": "question", "back": "answer"}]`,
          },
        ],
        temperature: 0.6,
        max_tokens: 1500,
      }),
    });

    const data = await response.json();
    const response_text =
      data.choices[0]?.message?.content || "[]";

    const jsonMatch = response_text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return [];
    }

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Error generating flashcards:", error);
    return [];
  }
}
