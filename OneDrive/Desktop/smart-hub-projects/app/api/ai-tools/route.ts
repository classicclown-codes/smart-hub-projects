import { NextRequest, NextResponse } from "next/server";
import {
  generateSummary,
  explainConcept,
  generateFlashcards,
} from "@/lib/ai/questionGenerator";
import { supabaseAdmin } from "@/lib/supabase/client";

/**
 * POST /api/ai-tools/summarize
 * Generate AI summary from content
 */
export async function POST(request: NextRequest) {
  try {
    if (request.nextUrl.pathname.includes("summarize")) {
      const body = await request.json();
      const { content, userId, title } = body;

      if (!content || !userId) {
        return NextResponse.json(
          { error: "Missing required fields" },
          { status: 400 }
        );
      }

      const summary = await generateSummary(content);

      // Store in database
      await supabaseAdmin.from("study_resources").insert({
        user_id: userId,
        type: "summary",
        title: title || "Untitled Summary",
        content: summary,
        source_text: content.substring(0, 500),
        topic: "General",
      });

      return NextResponse.json(
        {
          success: true,
          data: { summary },
        },
        { status: 200 }
      );
    } else if (request.nextUrl.pathname.includes("explain")) {
      const body = await request.json();
      const { concept, userId } = body;

      if (!concept || !userId) {
        return NextResponse.json(
          { error: "Missing required fields" },
          { status: 400 }
        );
      }

      const explanation = await explainConcept(concept);

      // Store in database
      await supabaseAdmin.from("study_resources").insert({
        user_id: userId,
        type: "explanation",
        title: concept,
        content: explanation,
        topic: concept,
      });

      return NextResponse.json(
        {
          success: true,
          data: { explanation },
        },
        { status: 200 }
      );
    } else if (request.nextUrl.pathname.includes("flashcards")) {
      const body = await request.json();
      const { content, userId, title, count = 10 } = body;

      if (!content || !userId) {
        return NextResponse.json(
          { error: "Missing required fields" },
          { status: 400 }
        );
      }

      const flashcards = await generateFlashcards(content, count);

      // Store resource
      const { data: resource } = await supabaseAdmin
        .from("study_resources")
        .insert({
          user_id: userId,
          type: "flashcard",
          title: title || "New Flashcard Set",
          content: JSON.stringify(flashcards),
          topic: "General",
        })
        .select()
        .single();

      return NextResponse.json(
        {
          success: true,
          data: {
            resourceId: resource?.id,
            flashcards,
            count: flashcards.length,
          },
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { error: "Invalid endpoint" },
      { status: 400 }
    );
  } catch (error) {
    console.error("AI tool error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "AI tool processing failed",
      },
      { status: 500 }
    );
  }
}
