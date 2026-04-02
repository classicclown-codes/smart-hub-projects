import { NextRequest, NextResponse } from "next/server";
import { generateQuestionsFromContent } from "@/lib/ai/questionGenerator";
import { validateContent } from "@/lib/utils/fileParser";
import { supabaseAdmin } from "@/lib/supabase/client";

/**
 * POST /api/questions/generate
 * Generate AI-powered MCQs from course material
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, numberOfQuestions = 5, topic = "General", userId } = body;

    // Validate inputs
    if (!content || !userId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate content
    const validation = validateContent(content);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    if (numberOfQuestions < 1 || numberOfQuestions > 50) {
      return NextResponse.json(
        { error: "Question count must be between 1-50" },
        { status: 400 }
      );
    }

    // Check user subscription
    const { data: subscription, error: subError } = await supabaseAdmin
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "active")
      .single();

    // Free users: max 3 questions/week
    // Premium users: unlimited
    const isFree = !subscription;

    if (isFree && numberOfQuestions > 3) {
      return NextResponse.json(
        {
          error: "Free users limited to 3 questions. Upgrade to premium for unlimited access.",
        },
        { status: 403 }
      );
    }

    // Generate questions using AI
    const questions = await generateQuestionsFromContent(
      content,
      numberOfQuestions,
      topic
    );

    if (!questions || questions.length === 0) {
      throw new Error("Failed to generate questions");
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          questions,
          totalGenerated: questions.length,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Question generation error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate questions",
      },
      { status: 500 }
    );
  }
}
