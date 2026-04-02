import { supabaseAdmin } from "@/lib/supabase/client";
import { User, ExamSession, Question } from "@/types";

/**
 * Core database queries for Smart Hub
 */

// ============ USERS ============

export async function getUserById(userId: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) console.error("Error fetching user:", error);
  return data || null;
}

export async function updateUserProfile(userId: string, updates: Partial<User>) {
  const { data, error } = await supabaseAdmin
    .from("users")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============ EXAM SESSIONS ============

export async function createExamSession(
  userId: string,
  questions: Question[],
  mode: "practice" | "exam"
): Promise<ExamSession> {
  const { data, error } = await supabaseAdmin
    .from("exam_sessions")
    .insert({
      user_id: userId,
      mode,
      total_questions: questions.length,
      status: "in_progress",
    })
    .select()
    .single();

  if (error) throw error;
  return { ...data, questions };
}

export async function completeExamSession(
  sessionId: string,
  score: number,
  totalQuestions: number
) {
  const scorePercentage = (score / totalQuestions) * 100;

  const { data, error } = await supabaseAdmin
    .from("exam_sessions")
    .update({
      status: "completed",
      end_time: new Date().toISOString(),
      correct_answers: score,
      score_percentage: scorePercentage,
    })
    .eq("id", sessionId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getUserExamHistory(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("exam_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// ============ QUESTIONS ============

export async function getQuestionsByTopic(topic: string, limit: number = 20) {
  const { data, error } = await supabaseAdmin
    .from("questions")
    .select("*")
    .eq("topic", topic)
    .limit(limit);

  if (error) throw error;
  return data;
}

export async function saveUserAnswer(
  sessionId: string,
  questionId: string,
  selectedAnswer: string,
  isCorrect: boolean,
  timeSpent: number
) {
  const { data, error } = await supabaseAdmin
    .from("user_answers")
    .insert({
      exam_session_id: sessionId,
      question_id: questionId,
      selected_answer: selectedAnswer,
      is_correct: isCorrect,
      time_spent: timeSpent,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============ TRANSACTIONS ============

export async function createTransaction(
  userId: string,
  amount: number,
  type: "subscription" | "assignment" | "ad_placement",
  referenceId: string
) {
  const { data, error } = await supabaseAdmin
    .from("transactions")
    .insert({
      user_id: userId,
      amount,
      type,
      reference_id: referenceId,
      currency: "NGN",
      status: "pending",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateTransactionStatus(
  transactionId: string,
  status: "success" | "failed" | "cancelled",
  paystackReference?: string
) {
  const { data, error } = await supabaseAdmin
    .from("transactions")
    .update({
      status,
      paystack_reference: paystackReference,
      updated_at: new Date().toISOString(),
    })
    .eq("id", transactionId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============ SUBSCRIPTIONS ============

export async function activateSubscription(
  userId: string,
  endDate: Date,
  paymentRef: string
) {
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .upsert(
      {
        user_id: userId,
        plan: "premium",
        status: "active",
        start_date: new Date().toISOString(),
        end_date: endDate.toISOString(),
        payment_ref: paymentRef,
      },
      { onConflict: "user_id" }
    )
    .select()
    .single();

  if (error) throw error;

  // Update user subscription status
  await supabaseAdmin
    .from("users")
    .update({
      subscription_status: "active",
      subscription_end_date: endDate.toISOString(),
    })
    .eq("id", userId);

  return data;
}

export async function getUserSubscription(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return data || null;
}
