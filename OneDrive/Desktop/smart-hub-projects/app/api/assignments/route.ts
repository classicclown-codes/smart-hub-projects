import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/client";

/**
 * POST /api/assignments/create
 * Create a new assignment request
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      title,
      description,
      subject,
      deadline,
      wordCount,
      budget,
      requirements,
      formatting,
    } = body;

    if (!userId || !title || !description || !deadline) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate deadline is in future
    const deadlineDate = new Date(deadline);
    if (deadlineDate <= new Date()) {
      return NextResponse.json(
        { error: "Deadline must be in the future" },
        { status: 400 }
      );
    }

    // Create assignment request
    const { data, error } = await supabaseAdmin
      .from("assignment_requests")
      .insert({
        user_id: userId,
        title,
        description,
        subject,
        deadline,
        word_count: wordCount,
        budget: budget || 2500, // Default ₦2,500
        requirements,
        formatting: formatting || "APA",
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: data.id,
          title: data.title,
          budget: data.budget,
          status: data.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Assignment creation error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to create assignment",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/assignments
 * Get all assignments for a user
 */
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "Missing userId" },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("assignment_requests")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json(
      {
        success: true,
        data,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Assignments fetch error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch assignments",
      },
      { status: 500 }
    );
  }
}
