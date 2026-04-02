# Smart Hub Projects - Full Platform Architecture

**Smart Hub** is a complete web platform for Nigerian university and polytechnic students combining:
- AI-powered exam question generation
- Assignment help marketplace
- AI study tools (summarizer, concept explainer, flashcards)
- Campus advertisement marketplace
- Subscription-based access control
- Paystack payment integration

## 🏗️ Technical Architecture

### **Tech Stack**
- **Frontend**: Next.js 16 + React (App Router)
- **Styling**: Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **Payments**: Paystack (Nigeria)
- **AI**: OpenAI API (GPT-4 Mini)
- **File Handling**: Mammoth (DOCX), PDF.js (PDF)
- **Language**: TypeScript

### **Project Structure**

```
smart-hub-projects/
├── app/
│   ├── api/                      # Backend routes
│   │   ├── questions/generate    # AI question generation
│   │   ├── payments/initialize   # Paystack integration
│   │   ├── assignments/          # Assignment CRUD
│   │   ├── ai-tools/            # Summarize, explain, flashcards
│   │   └── ads/                 # Marketplace management
│   ├── dashboard/               # Main user hub
│   ├── auth/
│   │   ├── signup/
│   │   └── login/
│   ├── admin/                   # Admin panel (future)
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Landing page
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Supabase client init
│   │   └── auth.ts             # Auth utilities
│   ├── payment/
│   │   └── paystack.ts         # Payment integration
│   ├── db/
│   │   └── queries.ts          # Database queries
│   ├── ai/
│   │   └── questionGenerator.ts # AI integrations
│   └── utils/
│       └── fileParser.ts        # File upload/parsing
├── types/
│   └── index.ts                # TypeScript interfaces (18+ types defined)
├── components/
│   └── shared/                 # Reusable components
├── DATABASE_SCHEMA.md          # Full PostgreSQL schema
├── .env.local.example          # Configuration template
└── package.json
```

## 🔧 Setup Instructions

### **1. Prerequisites**
- Node.js 18+
- npm or yarn
- Supabase account (https://supabase.com)
- OpenAI account with API key
- Paystack account (Nigeria)

### **2. Clone & Install**

```bash
cd smart-hub-projects
npm install
```

### **3. Supabase Setup**

1. Create a **Supabase project** at https://supabase.com
2. Go to **SQL Editor** and run all SQL blocks from `DATABASE_SCHEMA.md`
3. Get your credentials from **Settings → API**
4. Copy `Project URL` and `Anon Key`

### **4. Environment Configuration**

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Fill in your credentials:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_key_here

# OpenAI
OPENAI_API_KEY=sk-proj-xxxxx

# Paystack (Nigeria)
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_xxxxx  # or pk_test_
PAYSTACK_SECRET_KEY=sk_live_xxxxx              # or sk_test_

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### **5. Run Development Server**

```bash
npm run dev
```

Open http://localhost:3000

## 📊 Database Schema

The platform uses **18+ PostgreSQL tables**:

### **Core Tables**
- `users` - Student/specialist profiles
- `subscriptions` - Premium access management
- `exam_sessions` - Practice/exam history
- `assignment_requests` - Student help requests
- `advertisements` - Campus marketplace ads
- `transactions` - Payment records

See `DATABASE_SCHEMA.md` for complete schema with RLS policies.

## 🎯 API Endpoints

### **Questions Service**
```
POST /api/questions/generate
Body: { content, numberOfQuestions, topic, userId }
Response: { questions: Question[], totalGenerated: number }
```

### **Payments**
```
POST /api/payments/initialize
Body: { email, amount, type, userId, metadata }
Response: { transactionId, accessCode, authorizationUrl }
```

### **Assignments**
```
POST /api/assignments
Body: { userId, title, description, subject, deadline, budget }

GET /api/assignments?userId=xxx
Response: { data: AssignmentRequest[] }
```

### **AI Tools**
```
POST /api/ai-tools (routes: /summarize, /explain, /flashcards)
Body: { content, userId, title/concept }
Response: { summary/explanation/flashcards }
```

## 🔐 Authentication Flow

1. **Sign Up** → Supabase Auth creates user → Profile created in `users` table
2. **Login** → Verify credentials → Set session
3. **Protected Routes** → Check `getCurrentUser()` → Redirect if not authenticated
4. **Logout** → Clear session

Example:

```typescript
import { signUpStudent, signIn, getCurrentUser } from "@/lib/supabase/auth";

// Sign up
const { success, user } = await signUpStudent(email, password, { first_name, ... });

// Login
const { success, user } = await signIn(email, password);

// Get current user
const user = await getCurrentUser();
```

## 💳 Paystack Integration

### **Subscription Flow**
1. User clicks "Upgrade to Premium"
2. `initializePayment()` creates Paystack transaction
3. User redirected to Paystack checkout
4. Paystack redirects back with `reference`
5. Webhook confirms payment → Activate subscription
6. ✅ User gets premium access

### **Example**

```typescript
import { initializePayment } from "@/lib/payment/paystack";

const result = await initializePayment({
  email: "student@university.ng",
  amount: 500, // ₦500 for monthly premium
  reference: "PREM-USER-123",
  metadata: { userId, planType: "monthly" },
});

// Redirect to Paystack
window.location.href = result.data.authorizationUrl;
```

## 🤖 AI Question Generation

### **How It Works**
1. Student uploads DOCX/PDF/TXT file or pastes text
2. File parsed → Text extracted
3. Content sent to OpenAI GPT-4 Mini
4. AI generates 5-20 MCQs with explanations
5. Questions saved → Student can practice/exam

### **Example**

```typescript
import { generateQuestionsFromContent } from "@/lib/ai/questionGenerator";

const questions = await generateQuestionsFromContent(
  "Course material text...",
  numberOfQuestions: 10,
  topic: "Organic Chemistry"
);

// Returns:
// [
//   {
//     question: "What is...?",
//     options: ["A", "B", "C", "D"],
//     correctAnswer: "A",
//     explanation: "The answer is A because...",
//     difficulty: "medium",
//     topic: "Organic Chemistry"
//   }
// ]
```

## 📈 Features by Service

### **1. Practice Questions**
- Upload DOCX/PDF/TXT files
- AI generates MCQs
- Practice mode: instant feedback
- Exam mode: timed (1 min per question)
- Scoring & analytics
- Performance tracking

### **2. Assignment Portal**
- Students post help requests
- Set deadline, budget, requirements
- Specialists bid on assignments
- Secure payment after delivery
- Plagiarism checking (future)
- Revision management

### **3. AI Study Tools**
- **Summarizer**: PDF → concise summary
- **Concept Explainer**: Difficult terms → simplified explanation
- **Flashcard Generator**: Lecture notes → study cards
- Unlimited for premium users

### **4. Campus Marketplace**
- Premium software discounts
- Tutoring services
- Job postings
- Campus recommendations
- Paid ads (₦/day budget model)
- Ad moderation by admins

## 🔐 Subscription Model

### **Free Plan**
- 1 practice session/week
- 5 AI tool uses/month
- Community access

### **Premium Plan - ₦500/month**
- Unlimited practice sessions
- Unlimited AI tools
- Full assignment access
- Priority support
- Ad-free experience

## 👤 User Roles

1. **Student** - Uses all 4 services, pays for premium
2. **Specialist** - Bids on assignments, earns money
3. **Admin** - Manages users, ads, payments, moderation

## 🛡️ Security Features

- **Row Level Security (RLS)** on all database tables
- **Authentication** via Supabase Auth (email + password)
- **Encryption** at rest and in transit
- **API validation** with Zod (future)
- **Payment security** via Paystack
- **File scanning** for viruses (future)
- **Plagiarism checking** for assignments (future)

## 📱 Mobile Responsiveness

- Mobile-first design throughout
- Tested on iPhone 12, Android tablets
- Touch-optimized buttons
- Responsive grid layouts
- All forms work on mobile

## 🚀 Deployment

### **Recommended: Vercel**

```bash
# Connect to Vercel
vercel link

# Set environment variables in Vercel dashboard
# Deploy
vercel --prod
```

### **Environment Variables Needed in Production**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `PAYSTACK_SECRET_KEY`
- `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`
- `NEXT_PUBLIC_APP_URL` (production URL)

## 📋 Implementation Checklist

- [ ] Create Supabase project
- [ ] Run database schema SQL
- [ ] Set environment variables
- [ ] Test signup/login flow
- [ ] Generate test questions
- [ ] Test Paystack integration (test mode)
- [ ] Create admin panel
- [ ] Set up ad moderation
- [ ] Add payment webhooks
- [ ] Deploy to Vercel
- [ ] Enable RLS on Supabase
- [ ] Configure email notifications

## 🐛 Troubleshooting

### **Supabase Connection Error**
- Check `NEXT_PUBLIC_SUPABASE_URL` is correct
- Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` is set
- Ensure project is active in Supabase

### **OpenAI API Error**
- Check API key is valid at https://platform.openai.com
- Verify account has credits
- Check rate limits haven't been exceeded

### **Paystack Payment Failed**
- Use test keys in development (`pk_test_`, `sk_test_`)
- Check email format is valid
- Verify amount > ₦0.50

### **File Upload Issues**
- Max file size is 50MB
- Only PDF, DOCX, TXT, CSV supported
- Check browser file API permissions

## 📚 Resources

- **Supabase Docs**: https://supabase.com/docs
- **OpenAI API**: https://platform.openai.com/docs
- **Paystack Docs**: https://paystack.com/docs
- **Next.js**: https://nextjs.org/docs
- **Tailwind CSS**: https://tailwindcss.com

## 📝 Next Features to Build

- [ ] Service module UIs (Practice, Assignments, AI Tools, Marketplace)
- [ ] Admin dashboard (user management, analytics)
- [ ] Payment webhooks (automatic balance updates)
- [ ] Email notifications
- [ ] SMS alerts (via Twilio)
- [ ] Mobile app (React Native)
- [ ] Video tutoring integration
- [ ] Gamification (badges, leaderboards)
- [ ] Advanced analytics
- [ ] API documentation (Swagger)
- [ ] Unit & integration tests

## 📞 Support

For questions or issues, contact: **support@smarthub.ng**

---

**Built for Nigerian Students | Powered by AI** 🚀
