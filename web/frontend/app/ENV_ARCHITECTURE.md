# Environment Variables Architecture

## Visual Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     YOUR APPLICATION                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────┐    ┌─────────────────────────┐ │
│  │      FRONTEND          │    │       BACKEND           │ │
│  │   (Browser/Public)     │◄───┤   (Server/Private)     │ │
│  │                        │    │                         │ │
│  │  Uses: .env (root)     │    │  Uses: backend/.env     │ │
│  │                        │    │                         │ │
│  │  ┌──────────────────┐  │    │  ┌──────────────────┐  │ │
│  │  │ VITE_API_URL     │  │    │  │ DATABASE_URL     │  │ │
│  │  │ VITE_STRIPE_PK   │  │    │  │ JWT_SECRET       │  │ │
│  │  │ VITE_RECAPTCHA   │  │    │  │ STRIPE_SK        │  │ │
│  │  └──────────────────┘  │    │  │ SENDER_TOKEN     │  │ │
│  │         ▲              │    │  └──────────────────┘  │ │
│  │         │              │    │         ▲              │ │
│  │    ✅ EXPOSED         │    │    🔒 PRIVATE         │ │
│  │    to browser         │    │    never exposed      │ │
│  └────────────────────────┘    └─────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## File Locations

```
app/
├── .env                    ← Frontend (PUBLIC)
│   └── VITE_* variables only
│
├── src/
│   ├── config/
│   │   └── env.ts         ← Reads import.meta.env.VITE_*
│   └── ...
│
└── backend/
    ├── .env               ← Backend (PRIVATE)
    │   └── All secrets here
    │
    └── config/
        └── database.ts    ← Reads process.env.*
```

## Data Flow

### Frontend Request Flow
```
User Browser
    │
    ├─ Reads: import.meta.env.VITE_API_URL
    │  (from root .env)
    │
    └─ Makes API call to: http://localhost:8000/api/auth/login
           │
           └─ Sends: { email, password, recaptchaToken }
              (NO secrets sent!)
```

### Backend Processing Flow
```
Express Server
    │
    ├─ Reads: process.env.DATABASE_URL
    │  (from backend/.env)
    │
    ├─ Reads: process.env.JWT_SECRET
    │  (from backend/.env)
    │
    └─ Returns: { token, user }
       (JWT signed with secret)
```

## Security Comparison

### ❌ WRONG (Your Old Setup)
```
Root .env:
├── VITE_API_URL=...              ✅ OK (public)
├── VITE_STRIPE_PK=...            ✅ OK (public key)
├── STRIPE_SECRET_KEY=...         ❌ DANGER! (secret in frontend folder)
├── RECAPTCHA_SECRET_KEY=...      ❌ DANGER! (secret in frontend folder)
└── SENDER_API_TOKEN=...          ❌ DANGER! (secret in frontend folder)
```

**Problem**: Even without `VITE_*` prefix, these secrets are in the frontend folder and could be accidentally exposed or committed.

### ✅ CORRECT (New Setup)
```
Root .env (Frontend):
├── VITE_API_URL=...              ✅ OK (public)
├── VITE_STRIPE_PK=...            ✅ OK (public key)
└── VITE_RECAPTCHA_SITE_KEY=...   ✅ OK (site key)

Backend .env (Backend):
├── DATABASE_URL=...              ✅ OK (private, server-only)
├── JWT_SECRET=...                ✅ OK (private, server-only)
├── STRIPE_SECRET_KEY=...         ✅ OK (private, server-only)
├── RECAPTCHA_SECRET_KEY=...      ✅ OK (private, server-only)
└── SENDER_API_TOKEN=...          ✅ OK (private, server-only)
```

**Benefit**: Clear separation, no risk of exposing secrets.

## Real-World Example

### Stripe Payment Flow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Frontend (Browser)                                        │
│    - Has: VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...)        │
│    - Creates: Stripe checkout session                       │
│    - Sends to backend: { amount, plan }                     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Backend (Server)                                          │
│    - Has: STRIPE_SECRET_KEY (sk_test_...)                   │
│    - Creates: Actual payment with Stripe API                │
│    - Returns: { sessionId }                                  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Frontend (Browser)                                        │
│    - Redirects user to Stripe checkout                      │
│    - User completes payment                                  │
└─────────────────────────────────────────────────────────────┘
```

**Why this works:**
- Frontend never sees `STRIPE_SECRET_KEY`
- Backend never exposes secret to browser
- Secure payment processing

## Common Mistakes

### Mistake 1: Using Backend Secrets in Frontend
```typescript
// ❌ WRONG - Frontend code
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
// This won't work and would be insecure if it did!
```

```typescript
// ✅ CORRECT - Frontend code
const stripe = new Stripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
// Uses public key, safe to expose
```

### Mistake 2: Forgetting VITE_ Prefix
```env
# ❌ WRONG - Frontend .env
API_URL=http://localhost:8000
# Won't be accessible in frontend!
```

```env
# ✅ CORRECT - Frontend .env
VITE_API_URL=http://localhost:8000
# Accessible as import.meta.env.VITE_API_URL
```

### Mistake 3: Committing .env Files
```bash
# ❌ WRONG
git add .env
git commit -m "Add config"
# Secrets now in git history forever!
```

```bash
# ✅ CORRECT
# Add to .gitignore first
echo ".env" >> .gitignore
echo "backend/.env" >> .gitignore
git add .gitignore
```

## Quick Decision Tree

```
Do you need this variable in the browser?
│
├─ YES → Put in root .env with VITE_ prefix
│         Example: VITE_API_URL
│
└─ NO → Put in backend/.env without VITE_ prefix
          Example: DATABASE_URL, JWT_SECRET
```

## Testing Your Setup

### Test 1: Frontend Variables
```typescript
// In browser console (F12)
console.log(import.meta.env.VITE_API_URL)
// Should show: "http://localhost:8000"

console.log(import.meta.env.DATABASE_URL)
// Should show: undefined (good!)
```

### Test 2: Backend Variables
```typescript
// In backend code
console.log(process.env.DATABASE_URL)
// Should show: "postgres://..."

console.log(process.env.VITE_API_URL)
// Should show: undefined (backend doesn't need it)
```

### Test 3: Build Output
```bash
npm run build
# Check dist/assets/*.js files
# Should NOT contain DATABASE_URL or JWT_SECRET
```

## Summary

| Aspect | Frontend .env | Backend .env |
|--------|---------------|--------------|
| **Location** | `/app/.env` | `/app/backend/.env` |
| **Prefix** | `VITE_*` required | No prefix needed |
| **Exposed** | Yes (to browser) | No (server only) |
| **Examples** | API URLs, public keys | Passwords, secrets |
| **Access** | `import.meta.env.*` | `process.env.*` |
| **Security** | Public, safe to expose | Private, never expose |

**Key Takeaway**: Keep secrets in `backend/.env`, only public config in root `.env` with `VITE_*` prefix.
