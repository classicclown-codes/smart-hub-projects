/**
 * Smart Hub Platform - Complete Type Definitions
 */

// ============ AUTH & USERS ============
export interface User {
  id: string;
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  institution: string; // University/Polytechnic name
  level: string; // 100-400 level or HND year
  avatar_url?: string;
  bio?: string;
  role: "student" | "specialist" | "admin"; // User roles
  subscription_status: "active" | "inactive" | "trial";
  subscription_end_date?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan: "free" | "premium"; // ₦500/month for premium
  status: "active" | "cancelled" | "expired";
  start_date: Date;
  end_date: Date;
  payment_ref: string;
  created_at: Date;
}

// ============ PRACTICE QUESTIONS & EXAMS ============
export interface Question {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: "A" | "B" | "C" | "D";
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
}

export interface ExamSession {
  id: string;
  user_id: string;
  questions: Question[];
  mode: "practice" | "exam";
  start_time: Date;
  end_time?: Date;
  total_questions: number;
  correct_answers: number;
  score_percentage: number;
  status: "in_progress" | "completed" | "abandoned";
  created_at: Date;
}

export interface UserAnswer {
  id: string;
  exam_session_id: string;
  question_id: string;
  selected_answer: "A" | "B" | "C" | "D" | null;
  is_correct: boolean;
  time_spent: number; // seconds
}

// ============ ASSIGNMENTS ============
export interface AssignmentRequest {
  id: string;
  user_id: string; // Student requesting
  title: string;
  description: string;
  subject: string;
  deadline: Date;
  word_count?: number;
  budget: number; // Quoted price in ₦
  status: "pending" | "matched" | "in_progress" | "completed" | "cancelled";
  files?: string[]; // File URLs
  requirements?: string;
  formatting: "APA" | "MLA" | "Chicago" | "Harvard" | "None";
  created_at: Date;
  updated_at: Date;
}

export interface AssignmentMatch {
  id: string;
  request_id: string;
  specialist_id: string; // Expert user ID
  status: "pending" | "accepted" | "rejected" | "completed";
  bid_amount: number;
  completion_date?: Date;
  plagiarism_score?: number; // 0-100, must be <15%
  revision_notes?: string;
  created_at: Date;
}

export interface AssignmentSubmission {
  id: string;
  match_id: string;
  submission_url: string;
  submitted_at: Date;
  revision_count: number;
}

// ============ AI STUDY TOOLS ============
export interface StudyResource {
  id: string;
  user_id: string;
  type: "summary" | "flashcard" | "explanation";
  title: string;
  source_text?: string;
  source_file?: string;
  content: string;
  topic: string;
  generated_at: Date;
}

export interface Flashcard {
  id: string;
  resource_id: string;
  front: string; // Question
  back: string; // Answer
  difficulty: "easy" | "medium" | "hard";
}

export interface FlashcardSet {
  id: string;
  user_id: string;
  name: string;
  flashcards: Flashcard[];
  total_cards: number;
  created_at: Date;
}

// ============ CAMPUS ADS MARKETPLACE ============
export interface Advertisement {
  id: string;
  advertiser_id: string; // Admin or business user
  title: string;
  description: string;
  category: "software" | "services" | "products" | "tutoring" | "jobs" | "other";
  image_url: string;
  redirect_url?: string;
  budget_daily: number; // ₦/day
  budget_total: number; // Total ₦
  impressions: number;
  clicks: number;
  status: "pending" | "active" | "paused" | "rejected";
  start_date: Date;
  end_date: Date;
  moderation_notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface AdImpression {
  id: string;
  ad_id: string;
  user_id: string;
  viewed_at: Date;
  clicked: boolean;
}

// ============ PAYMENTS & TRANSACTIONS ============
export interface Transaction {
  id: string;
  user_id: string;
  amount: number; // ₦
  currency: "NGN";
  type: "subscription" | "assignment" | "ad_placement";
  reference_id: string; // Paystack or internal reference
  status: "pending" | "success" | "failed" | "cancelled";
  paystack_reference?: string;
  created_at: Date;
  updated_at: Date;
}

export interface PaymentRecord {
  id: string;
  transaction_id: string;
  paystack_access_code: string;
  authorization_url: string;
  payment_method: string;
  completed_at?: Date;
}

// ============ ADMIN & MODERATION ============
export interface AdminLog {
  id: string;
  admin_id: string;
  action: string;
  resource_type: "user" | "ad" | "assignment" | "payment";
  resource_id: string;
  details: Record<string, any>;
  created_at: Date;
}

export interface Moderation {
  id: string;
  resource_type: "assignment" | "ad" | "review";
  resource_id: string;
  status: "pending" | "approved" | "flagged" | "rejected";
  reason?: string;
  reviewer_id?: string;
  reviewed_at?: Date;
}

// ============ MESSAGES & NOTIFICATIONS ============
export interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  subject: string;
  body: string;
  related_to: string; // "assignment", "ad", etc
  related_id: string;
  read: boolean;
  created_at: Date;
}

export interface Notification {
  id: string;
  user_id: string;
  type: "assignment_matched" | "payment_received" | "submission_ready" | "ad_approved";
  title: string;
  description: string;
  related_link?: string;
  read: boolean;
  created_at: Date;
}
