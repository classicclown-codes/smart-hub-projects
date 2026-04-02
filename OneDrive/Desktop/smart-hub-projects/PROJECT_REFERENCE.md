# Smart Hub - Project Reference Guide

Quick reference for all files, folders, and their purposes.

## 📂 Project Structure Overview

```
smart-hub-projects/
├── README.md                      ← Start here! Main documentation
├── GETTING_STARTED.md             ← Setup guide (12 steps)
├── DATABASE_SCHEMA.md             ← PostgreSQL schema for Supabase
├── .env.local.example             ← Environment template
├── .env.local                     ← YOUR credentials (create from example)
├── package.json                   ← Dependencies
├── next.config.ts                 ← Next.js config
├── tsconfig.json                  ← TypeScript config
├── tailwind.config.ts             ← Tailwind CSS config
│
├── app/                           # Next.js pages & API routes
│   ├── layout.tsx                 # Root layout with metadata
│   ├── page.tsx                   # Landing page
│   ├── api/
│   │   ├── questions/
│   │   │   └── generate/
│   │   │       └── route.ts       # POST: Generate MCQs (subscription-aware)
│   │   ├── payments/
│   │   │   └── initialize/
│   │   │       └── route.ts       # POST: Paystack payment init
│   │   ├── assignments/
│   │   │   └── route.ts           # POST/GET: Create & fetch assignments
│   │   └── ai-tools/
│   │       └── route.ts           # POST: Summarize/explain/flashcards
│   ├── auth/
│   │   ├── signup/
│   │   │   └── page.tsx           # Student registration form
│   │   └── login/
│   │       └── page.tsx           # Login form
│   ├── dashboard/
│   │   ├── page.tsx               # Main hub (all 4 services)
│   │   ├── practice/              # [Future: Practice module]
│   │   ├── assignments/           # [Future: Assignment portal]
│   │   ├── ai-tools/              # [Future: AI tools UI]
│   │   └── marketplace/           # [Future: Marketplace UI]
│   ├── admin/                     # [Future: Admin-only pages]
│   └── globals.css                # Global Tailwind styles
│
├── lib/                           # Business logic
│   ├── supabase/
│   │   ├── client.ts              # Supabase client init (client + admin)
│   │   └── auth.ts                # Auth: signup, login, logout, password reset
│   ├── payment/
│   │   └── paystack.ts            # Paystack: init, verify, webhooks, subscriptions
│   ├── db/
│   │   └── queries.ts             # 20+ database query functions
│   ├── ai/
│   │   └── questionGenerator.ts   # OpenAI: generate questions, summarize, explain, flashcards
│   └── utils/
│       └── fileParser.ts          # Parse PDF, DOCX, TXT, CSV (up to 50MB)
│
├── types/
│   └── index.ts                   # 40+ TypeScript interfaces (User, Question, etc)
│
├── components/
│   └── shared/                    # [Future: Reusable React components]
│
├── public/                        # Static files (images, fonts)
│
└── node_modules/                  # Installed packages (446 total)
```

---

## 🔑 Key Files Explained

### Configuration Files

| File | Purpose |
|------|---------|
| `.env.local.example` | Template for environment variables - copy to `.env.local` |
| `.env.local` | YOUR credentials (don't commit to git!) |
| `package.json` | Dependencies and npm scripts |
| `next.config.ts` | Next.js configuration |
| `tsconfig.json` | TypeScript settings |
| `tailwind.config.ts` | Tailwind CSS theme |

### Documentation

| File | Purpose |
|------|---------|
| `README.md` | Complete platform documentation |
| `GETTING_STARTED.md` | 12-step setup guide |
| `DATABASE_SCHEMA.md` | PostgreSQL SQL for Supabase |

---

## 📄 API Routes Reference

### Questions API
**File**: `app/api/questions/generate/route.ts`

Generate multiple choice questions from content using AI.

```typescript
POST /api/questions/generate

Request:
{
  content: string          // 100-200k characters
  numberOfQuestions: 1-50  // How many questions to generate
  topic: string            // Subject/topic
  userId: string           // Student ID
}

Response Success:
{
  success: true,
  data: {
    questions: Question[],  // Array of MCQs with explanations
    totalGenerated: number
  }
}

Response Error:
{
  success: false,
  error: string            // "Subscription limit exceeded" or other message
}

Subscription Rules:
- Free: 3 questions/week
- Premium: Unlimited
```

### Payments API
**File**: `app/api/payments/initialize/route.ts`

Initialize Paystack payment flow for subscriptions/assignments/ads.

```typescript
POST /api/payments/initialize

Request:
{
  email: string            // User email (for Paystack)
  amount: number           // Amount in ₦ (500, 2500, etc)
  type: string             // "subscription", "assignment", or "ad_placement"
  userId: string           // Who's paying
  metadata?: object        // Additional data
}

Response Success:
{
  success: true,
  data: {
    transactionId: string,
    accessCode: string,
    reference: string,     // Unique Paystack reference
    authorizationUrl: string // Redirect user here
  }
}

Example Flow:
1. User clicks "Upgrade" on dashboard
2. Frontend calls /api/payments/initialize
3. Get authorizationUrl back
4. Redirect user: window.location.href = authorizationUrl
5. User pays on Paystack
6. Paystack redirects back to app
7. Webhook verifies and activates subscription
```

### Assignments API
**File**: `app/api/assignments/route.ts`

Create and retrieve student assignment help requests.

```typescript
POST /api/assignments
{
  userId: string
  title: string            // "Need help with Organic Chemistry"
  description: string      // Full requirements
  subject: string          // Subject area
  deadline: date           // When it's due
  wordCount: number        // Expected pages/words
  budget?: number          // How much they'll pay (default: ₦2,500)
  requirements?: string    // Special formatting, style, etc
  formatting?: string      // APA, Harvard, etc
}

Response:
{
  success: true,
  data: {
    assignmentId: string,
    status: "pending",     // Waiting for specialists to bid
    createdAt: date
  }
}

GET /api/assignments?userId=xxx
Response:
{
  success: true,
  data: [
    {
      id: string,
      title: string,
      description: string,
      subject: string,
      deadline: date,
      budget: number,
      status: "pending" | "matched" | "in_progress" | "completed",
      createdAt: date
    }
  ]
}
```

### AI Tools API
**File**: `app/api/ai-tools/route.ts`

Unified endpoint for AI study tools (summarize, explain, flashcards).

```typescript
POST /api/ai-tools

Request:
{
  tool: "summarize" | "explain" | "flashcards"  // Which tool to use
  content: string         // Text to process
  userId: string          // Student ID
  title?: string          // For results (e.g., "Photosynthesis Summary")
  concept?: string        // For explain (e.g., "Electronegativity")
}

SUMMARIZE Response:
{
  success: true,
  data: {
    summary: string,      // Concise summary
    keyPoints: string[],  // Main ideas extracted
    resourceId: string    // Saved to study_resources table
  }
}

EXPLAIN Response:
{
  success: true,
  data: {
    explanation: string,  // Simplified explanation
    examples: string[],   // Real-world examples
    resourceId: string
  }
}

FLASHCARDS Response:
{
  success: true,
  data: {
    flashcards: Array<{   // Array of flashcard pairs
      question: string,
      answer: string
    }>,
    count: number,
    resourceId: string
  }
}
```

---

## 🔑 Library Functions Reference

### Authentication (`lib/supabase/auth.ts`)

```typescript
// Sign up new student
const { success, user, error } = await signUpStudent(
  email, 
  password, 
  {
    first_name: "John",
    last_name: "Doe",
    institution: "University of Lagos",
    level: "300"
  }
)

// Log in
const { success, user, error } = await signIn(email, password)

// Get current user in protected routes
const user = await getCurrentUser()
if (!user) redirect('/auth/login')

// Log out
await signOut()

// Password reset
const { success, error } = await resetPassword(email)
```

### Database Queries (`lib/db/queries.ts`)

```typescript
// Users
const user = await getUserById(userId)
await updateUserProfile(userId, { first_name: "John" })

// Exams
const session = await createExamSession(userId, questions, mode)
const completed = await completeExamSession(sessionId, score)
const history = await getUserExamHistory(userId)

// Questions
const questions = await getQuestionsByTopic(topic, limit)
await saveUserAnswer(sessionId, questionId, selectedOption)

// Subscriptions
const sub = await getUserSubscription(userId)
await activateSubscription(userId, planType)

// Transactions
const txn = await createTransaction(type, amount, userId, reference)
await updateTransactionStatus(transactionId, "success")
```

### Payments (`lib/payment/paystack.ts`)

```typescript
// Initialize payment
const result = await initializePayment({
  email: "student@university.ng",
  amount: 500,           // ₦500
  reference: "PREM-123",
  metadata: { userId, type: "subscription" }
})
// result.data.authorizationUrl → redirect here

// Verify payment
const verified = await verifyPayment(reference)

// Create subscription plan
await createSubscriptionPlan(
  "monthly_premium",
  500,                   // ₦500/month
  "monthly"
)

// Verify webhook signature (for backend)
const isValid = verifyPaystackWebhook(signature, body)
```

### AI Services (`lib/ai/questionGenerator.ts`)

```typescript
// Generate questions from course material
const questions = await generateQuestionsFromContent(
  content,                // "Chapter 5: Photosynthesis..."
  10,                     // numberOfQuestions
  "Biology"               // topic
)

// Summarize academic content
const { summary, keyPoints } = await generateSummary(content)

// Explain difficult concept
const { explanation, examples } = await explainConcept("Mitosis")

// Generate flashcards
const flashcards = await generateFlashcards(
  "Lecture notes...", 
  20  // number of pairs
)
```

### File Parsing (`lib/utils/fileParser.ts`)

```typescript
// Extract text from uploaded file
const { success, text, fileName, fileSize } = await extractTextFromFile(file)
// Supports: PDF, DOCX, TXT, CSV (up to 50MB)

// Validate extracted content
const { valid, errors, charCount } = validateContent(text)
// Requires: 100-200,000 characters

// Clean text for AI processing
const cleaned = cleanText(text)
```

---

## 🗄️ Database Tables Overview

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| `users` | Student/specialist profiles | id, email, role, institution, subscription_status |
| `subscriptions` | Premium access tracking | user_id, plan, status, end_date |
| `exam_sessions` | Practice/exam history | user_id, questions, mode, score, status |
| `questions` | Generated MCQs | question, options, correctAnswer, explanation, topic |
| `user_answers` | Individual answer tracking | session_id, question_id, user_answer, is_correct |
| `assignment_requests` | Student help requests | title, description, deadline, budget, status |
| `assignment_matches` | Specialist bids | request_id, specialist_id, bid_amount |
| `study_resources` | AI-generated content | type, content, topic, user_id |
| `advertisements` | Campus marketplace ads | category, content, daily_budget, status |
| `transactions` | Payment records | type, amount, status, reference, user_id |

See `DATABASE_SCHEMA.md` for complete SQL with RLS policies.

---

## 🎨 UI Components Architecture

Currently prepared (directories exist):

- `components/shared/` - Reusable components (to be built)

Future components to build:
- QuestionCard - Display single MCQ
- FileUploader - Accept PDF/DOCX/TXT
- ExamTimer - Countdown for mock exams
- SubscriptionModal - Upgrade prompt
- AssignmentForm - Create new request
- SpecialistBidCard - Show specialist bids
- AdBrowseCard - Display marketplace ad

---

## 📊 TypeScript Types (`types/index.ts`)

All data structures used throughout platform:

```typescript
// Users
User
Subscription
SubscriptionPlan

// Exams
ExamSession
ExamMode
Question
UserAnswer
ExamScoreRecord

// Assignments
AssignmentRequest
AssignmentMatch
AssignmentSubmission

// Study Tools
StudyResource
Flashcard
FlashcardSet

// Marketplace
Advertisement
AdCategory
AdImpression

// Payments
Transaction
PaymentRecord
TransactionType

// Admin
AdminLog
Moderation

// Shared
DifficultyLevel
UserRole
SubscriptionStatus
```

See `types/index.ts` for full interface definitions.

---

## 🚀 Environment Variables Checklist

Before running, ensure `.env.local` has:

```
✓ NEXT_PUBLIC_SUPABASE_URL        (from Supabase Settings)
✓ NEXT_PUBLIC_SUPABASE_ANON_KEY   (from Supabase Settings)
✓ SUPABASE_SERVICE_ROLE_KEY       (from Supabase Settings)
✓ OPENAI_API_KEY                  (from OpenAI Platform)
✓ NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY (from Paystack Dashboard)
✓ PAYSTACK_SECRET_KEY             (from Paystack Dashboard)
✓ NEXT_PUBLIC_APP_URL             (http://localhost:3000 for dev)
✓ NODE_ENV                        (development)
```

---

## 📈 Development Workflow

### 1. After Setup
```bash
npm run dev
# Server runs at http://localhost:3000
# Hot reload on file changes
```

### 2. Before Committing
```bash
npm run build
# Verifies TypeScript compilation
# Catches type errors early
```

### 3. When Deploying
```bash
npm run build        # Build for production
vercel --prod        # Deploy to Vercel
```

---

## 🔄 Service Module Implementation Order

**Current Status**: ✅ Backend complete (auth, payments, AI, database)

**Recommended Next Steps**:

1. **Practice Questions UI** (highest priority)
   - File upload interface
   - Question display
   - Practice mode (instant feedback)
   - Exam mode (timer, scoring)

2. **Assignment Portal UI**
   - Request creation form
   - Specialist matching dashboard
   - Bid acceptance & payment
   - Work delivery & checking

3. **AI Study Tools UI**
   - Tool selector (Summarize/Explain/Flashcards)
   - Input textarea
   - Results display & save

4. **Campus Marketplace UI**
   - Ad browsing grid
   - Category filtering
   - Ad posting form

5. **Admin Panel**
   - User management
   - Payment reconciliation
   - Ad moderation
   - Analytics dashboard

---

## 🐛 Quick Debugging

| Problem | Solution |
|---------|----------|
| Module not found | Run `npm install` |
| TypeScript errors | Check `.env.local` exists, Run `npm run build` |
| API returns 401 | Verify authentication token, Check `.env.local` |
| Supabase connection fails | Verify project is active, Check SUPABASE_URL is correct |
| OpenAI returns 401 | Verify API key is correct, Check OpenAI account has credits |
| Paystack Error | Use test keys in development, Check amount > 0.50 |

---

## 📚 Learn More

- 📖 Full setup: `GETTING_STARTED.md`
- 🎯 API docs: `README.md` → "🎯 API Endpoints"
- 🗄️ Database: `DATABASE_SCHEMA.md`
- 📝 Types: `types/index.ts`
- 🔐 Auth: `lib/supabase/auth.ts`
- 💳 Payments: `lib/payment/paystack.ts`
- 🤖 AI: `lib/ai/questionGenerator.ts`

---

**Happy Building! 🚀**

Next: Choose a service module and I'll help you build the UI!
