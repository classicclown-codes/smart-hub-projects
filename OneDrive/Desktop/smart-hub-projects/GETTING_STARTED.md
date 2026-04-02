# Smart Hub - Getting Started Guide

Complete step-by-step setup to launch the Smart Hub platform on your local machine.

## ⏱ Estimated Setup Time: 20-30 minutes

---

## Step 1: Verify Prerequisites ✅

Before starting, ensure you have:

- **Node.js 18+** - [Download](https://nodejs.org)
  ```bash
  node --version  # Should be >= 18
  npm --version   # Should be >= 9
  ```

- **Git** (optional for cloning)

- **Text Editor** - VS Code recommended

- **Accounts Required**:
  - Supabase: https://supabase.com (free)
  - OpenAI: https://platform.openai.com (free trial ~$5)
  - Paystack: https://paystack.com (Nigerian processors)

---

## Step 2: Install Dependencies

Navigate to project directory:

```bash
cd ~/Desktop/smart-hub-projects
```

Install all npm packages:

```bash
npm install
```

**Expected output**:
- ~446 packages installed
- 5 peer dependency warnings (okay to ignore)
- No build errors

---

## Step 3: Create Supabase Project

### 3.1 Create Account & Project

1. Go to https://supabase.com
2. Click **"Sign Up"** → Create account with email
3. Click **"New Project"**
4. Fill in:
   - **Database Password**: Create strong password (save it!)
   - **Region**: Choose nearest to Nigeria (try London/EU if available)
   - **Pricing Plan**: Free tier is fine for MVP
5. Click **"Create new project"** → Wait 2-3 minutes for setup

### 3.2 Get Your API Credentials

1. In Supabase dashboard, click **Settings** (bottom left)
2. Go to **API** tab
3. Copy these values:
   - **Project URL** (under "Project URLs")
   - **Anon Key** (under "Project API keys")
   - **Service Role Key** (under "Project API keys" - Secret)

4. **Save these credentials somewhere safe** (we'll use them next)

### 3.3 Run Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Open file: `DATABASE_SCHEMA.md` from project root
3. Copy ALL SQL code blocks (don't skip any)
4. Paste into Supabase SQL Editor
5. Click **"Run"** button
6. Wait for success message

**You should see all 10+ tables created with green checkmarks**

---

## Step 4: Create OpenAI API Key

### 4.1 Sign Up for OpenAI

1. Go to https://platform.openai.com
2. Click **"Sign Up"** → Create account
3. Verify email
4. Add phone number for verification

### 4.2 Get API Key

1. Click profile icon (top right) → **"API keys"**
2. Click **"+ Create new secret key"**
3. Name it: `smart-hub-dev`
4. **Copy the key immediately** (can't retrieve later)

**Save this key - you'll need it next**

---

## Step 5: Create Paystack Account (Optional for Testing)

### 5.1 Register

1. Go to https://paystack.com
2. Click **"Create Account"**
3. Fill in business details (can use personal details for testing)
4. Verify email + phone

### 5.2 Get Test Keys

1. Go to **Settings** → **API Keys & Webhooks**
2. You'll see **Public Key** and **Secret Key** for both Test and Live
3. For now, use **Test Keys** (start with `pk_test_` and `sk_test_`)

**Save both test keys**

---

## Step 6: Configure Environment Variables

### 6.1 Create .env.local File

In project root `smart-hub-projects/`, create file named `.env.local`:

```bash
# Option 1: Copy from template
cp .env.local.example .env.local

# Option 2: Create manually
# On Windows PowerShell:
New-Item -Path ".env.local" -ItemType File
```

### 6.2 Fill in Your Credentials

Open `.env.local` and add your values:

```env
# ============================================
# SUPABASE (from Step 3)
# ============================================
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-anon-key-here...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...your-service-key-here...

# ============================================
# OPENAI (from Step 4)
# ============================================
OPENAI_API_KEY=sk-proj-...your-openai-key-here...

# ============================================
# PAYSTACK (from Step 5 - use TEST keys)
# ============================================
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_...your-public-test-key...
PAYSTACK_SECRET_KEY=sk_test_...your-secret-test-key...

# ============================================
# APP CONFIGURATION
# ============================================
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

**Double-check all keys are filled before proceeding!**

---

## Step 7: Verify Build

Check that TypeScript compilation works:

```bash
npm run build
```

**Expected output**:
- ✅ Successfully compiled 25+ files
- No TypeScript errors
- ~46 static pages generated

If errors appear, check:
- All environment variables are set
- No typos in `.env.local`
- Run `npm install` again

---

## Step 8: Start Development Server

```bash
npm run dev
```

**Expected output**:
```
▲ Next.js 16.2.2
- Local:        http://localhost:3000
- Environments: .env.local

✓ Ready in 2.3s
```

---

## Step 9: Test the Application

### 9.1 Open in Browser

Navigate to http://localhost:3000 in your web browser

### 9.2 Verify Landing Page

You should see:
- **Smart Hub** logo and title
- Hero section with "Ace Your Exams with AI"
- Features grid (4 cards)
- Pricing cards (Free vs Premium ₦500/month)
- Navigation buttons

### 9.3 Test Authentication

1. Click **"Sign Up"** button
2. Fill in form:
   - Email: `test@university.ng`
   - Password: `Test@123456`
   - Institution: `University of Lagos`
   - Level: `300 Level`
   - First Name: `Test`
   - Last Name: `Student`
3. Click **"Sign Up"**

**Expected**: Redirects to dashboard

### 9.4 Test Dashboard

You should see:
- Welcome message: "Welcome back, Test"
- Subscription status: "Free Plan"
- 4 service cards:
  - Practice Questions
  - Assignment Help
  - AI Study Tools
  - Campus Marketplace

---

## Step 10: Test API Endpoints

### 10.1 Generate Questions (via API)

Use Postman or curl to test:

```bash
curl -X POST http://localhost:3000/api/questions/generate \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Photosynthesis is the process by which plants convert light energy into chemical energy stored in glucose.",
    "numberOfQuestions": 3,
    "topic": "Biology",
    "userId": "test-user-123"
  }'
```

**Expected response**:
```json
{
  "success": true,
  "data": {
    "questions": [
      {
        "question": "What is the main product of photosynthesis?",
        "options": ["A", "B", "C", "D"],
        "correctAnswer": "A",
        "explanation": "...",
        "difficulty": "easy",
        "topic": "Biology"
      }
    ],
    "totalGenerated": 3
  }
}
```

### 10.2 Initialize Payment

```bash
curl -X POST http://localhost:3000/api/payments/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@university.ng",
    "amount": 500,
    "type": "subscription",
    "userId": "test-user-123"
  }'
```

**Expected response**:
```json
{
  "success": true,
  "data": {
    "transactionId": "txn-...",
    "accessCode": "ac-...",
    "reference": "PREM-...",
    "authorizationUrl": "https://checkout.paystack.com/..."
  }
}
```

---

## Step 11: Common Issues & Fixes

### Issue: "Cannot find module '@supabase/supabase-js'"

**Fix**: Run `npm install` again
```bash
npm install
```

### Issue: "NEXT_PUBLIC_SUPABASE_URL is not set"

**Fix**: Check `.env.local` file
```bash
# Verify file exists
cat .env.local  # On Windows: type .env.local

# Verify all keys are present
# Restart dev server: Ctrl+C then npm run dev
```

### Issue: "OpenAI API Error: 401 Unauthorized"

**Fix**: 
- Verify API key is correct in `.env.local`
- Check key starts with `sk-proj-`
- Ensure OpenAI account has credits (check at https://platform.openai.com/account/billing/overview)

### Issue: "Database connection timeout"

**Fix**:
- Verify Supabase URL starts with `https://`
- Check that project is active in Supabase dashboard
- Verify anon key is exactly copied (no extra spaces)

### Issue: "Paystack webhook signature invalid"

**Fix**:
- Ensure `PAYSTACK_SECRET_KEY` is your Secret Key (not Public Key)
- Confirm it starts with `sk_test_` or `sk_live_`
- For testing, use test keys only

---

## Step 12: Next Steps After Setup

Once everything is working:

### ✅ Backend Features Ready
- Question generation via AI
- User authentication
- Subscription management (free tier)
- Payment initialization

### 🚀 Build Service Module UIs

**Option A: Practice Questions Module**
```bash
# Creates: /app/dashboard/practice/page.tsx
# Includes: File upload, question generator, practice/exam modes
```

**Option B: Assignment Portal**
```bash
# Creates: /app/dashboard/assignments/page.tsx
# Includes: Create request, specialist matching, payment
```

**Option C: AI Study Tools**
```bash
# Creates: /app/dashboard/ai-tools/page.tsx
# Includes: Summarizer, explainer, flashcard generator
```

**Option D: Campus Marketplace**
```bash
# Creates: /app/dashboard/marketplace/page.tsx
# Includes: Ad browsing, category filtering, posting ads
```

### 📊 Setup Admin Panel

```bash
# Creates admin-only pages for user/payment/ad management
/app/admin/dashboard
/app/admin/users
/app/admin/payments
/app/admin/assignments
```

### 🔄 Configure Webhooks

For production Paystack integration, set webhook URL in Paystack dashboard:
```
POST https://yourdomain.com/api/payments/webhook
```

### 🚀 Deploy to Production

Use Vercel for one-click deployment:
```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## 📞 Troubleshooting Checklist

Before asking for help, verify:

- [ ] Node.js 18+ installed (`node --version`)
- [ ] All npm packages installed (`npm install`)
- [ ] `.env.local` file created with NO TYPOS
- [ ] Supabase project created and database schema run
- [ ] OpenAI API key is valid and has credits
- [ ] Paystack test keys added to `.env.local`
- [ ] Dev server running (`npm run dev`)
- [ ] Can access http://localhost:3000
- [ ] No TypeScript errors in terminal

---

## 🎉 Success Indicators

Your setup is complete when:

✅ Landing page loads at http://localhost:3000
✅ Can sign up with email/password
✅ Dashboard displays after login
✅ Question generation API returns questions
✅ Payment initialization returns Paystack URL
✅ No errors in browser console or terminal

---

## 📚 Quick Reference

### Useful Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Run production build locally
npm start

# Check for TypeScript errors
npm run build

# View npm packages installed
npm list --depth=0
```

### API Documentation

All API routes are documented in README.md under "🎯 API Endpoints"

### Database Documentation

Full schema is in DATABASE_SCHEMA.md with all tables, relationships, and RLS policies

---

## 🏁 You're Ready!

Your Smart Hub platform is now set up and ready for development. 

**Next**: Choose a service module to build (Practice, Assignments, AI Tools, or Marketplace) and ask me to implement the UI.

Good luck! 🚀
