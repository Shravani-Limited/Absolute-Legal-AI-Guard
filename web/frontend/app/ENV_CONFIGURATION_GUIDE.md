# Environment Variables Configuration Guide

## ⚠️ IMPORTANT: Security Issue Found

Your root `.env` file contains **backend secrets** that should NOT be in the frontend environment. This is a security risk because:

1. **Frontend `.env` is exposed to the browser** (anything with `VITE_*` prefix)
2. **Backend secrets should never be public** (database passwords, JWT secrets, API tokens)
3. **Vite bundles all `VITE_*` variables** into the client-side JavaScript

---

## Correct Structure

### Frontend `.env` (Root Level)
**Location**: `/app/.env`
**Purpose**: Public configuration for the browser
**Rule**: Only `VITE_*` prefixed variables are exposed

```env
# ============================================
# FRONTEND ENVIRONMENT VARIABLES
# ============================================
# These are PUBLIC and exposed to the browser
# Only use VITE_* prefix for frontend variables
# ============================================

# Application
VITE_APP_NAME=Aegis Legal
VITE_APP_URL=http://localhost:5173

# API Configuration
VITE_API_BASE_URL=http://localhost:8000

# Stripe (PUBLIC key only)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_51234567890

# reCAPTCHA (SITE key only - public)
VITE_RECAPTCHA_SITE_KEY=6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI

# Environment
NODE_ENV=development
```

### Backend `.env` (Backend Folder)
**Location**: `/app/backend/.env`
**Purpose**: Private configuration for the server
**Rule**: NEVER expose these to the frontend

```env
# ============================================
# BACKEND ENVIRONMENT VARIABLES
# ============================================
# These are PRIVATE and should NEVER be exposed
# to the frontend or committed to git
# ============================================

# Server Configuration
NODE_ENV=development
PORT=8000
FRONTEND_URL=http://localhost:5173

# Database (PRIVATE)
DATABASE_URL=postgres://postgres:nqLrsJUrLxrlax37HI30Hz8l0WLYJ3l2yOL4YuwuqQcNZtI3GRPqYab6vC1HK28C@129.151.46.190:5433/postgres?sslmode=require

# JWT Secrets (PRIVATE - CHANGE IN PRODUCTION!)
JWT_SECRET=aegis-legal-jwt-secret-change-this-in-production-2026
JWT_REFRESH_SECRET=aegis-legal-refresh-secret-change-this-in-production-2026
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Stripe (SECRET key - PRIVATE)
STRIPE_SECRET_KEY=sk_test_51234567890
STRIPE_WEBHOOK_SECRET=whsec_test_secret

# reCAPTCHA (SECRET key - PRIVATE)
RECAPTCHA_SECRET_KEY=6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe

# Sender.net Email (PRIVATE)
SENDER_API_TOKEN=eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiIxIiwianRpIjoiOTFjZWVjYWQ1NGNhNzNjOGMyOTljMmRiMWU0ZDkyNjYwNjFlN2JjNGEzNzFlNGNhYjQzZjBmN2RkNjQwOGQwMzRiZmI2ZDJjZDc3N2ZjODciLCJpYXQiOjE3NjU1NTQwMjUuMTkyNjksIm5iZiI6MTc2NTU1NDAyNS4xOTI2OTMsImV4cCI6NDkxOTE1NDAyNS4xOTA5ODUsInN1YiI6IjEwMzUwODYiLCJzY29wZXMiOltdfQ.GT3J7IoTlc_3q2G6k19-7i4B_SJdLVXKl4snELFAIC7PQ3bo_oUjvBqeNILxxmeC34bLHkdSGPOT34OVpjPQ01khOHRvEMvl3FycGSgYcdJi6p53EaQ3pOrKO1qonllDDe9Uur-Au7n_Bn5t66IG8s4x-P91EQh1o1_oAPa74WTnQBbnWYiD8MspanLtWK8KD7Oio4Da5eW4-R7SnP4rftWF6HuR0ye1PYpHXw_kiO-3Hb6b_J8Nrs7idQXXsgwm1cpsjwDXozWIwk1_LbEzBU8SNahbb2PaiKczpaRyssFOR-qIsANQT2TkdLy-h7q3pET7ASL-B-Q2d7qF5wFIyP3y14NIjWP88nf--Idu2VuxXuf6OmlEaIhHe6JmljpJOHfpwZArOcn9cGeLyvc56ndI9lQZ6A36RhW8W7SgavtBJYV5KmibJb6C1E66PNn_Jv8QF9POwYLvv5H5fLRsmFwaXENtceP5yBi-y0_fwYlqnC3AysnH-XXSvoscpEm2mSjZxygPA55aCyPRqhzVhYYWnN7eobc6zUmmhXF0w90DfuZ1JmW5pGsTceA_SPYPg8wDdAHFpx_10EnvdNK4vLdDuXvib5yVzPkSvyBficoK2y4HN5nTsbLe7xRk1FApdbN4TA5hVof0nKGbDT2-d82mgdMha2sJI6WHXga7Eu8
SENDER_FROM_EMAIL=noreply@aegislegal.ai
SENDER_FROM_NAME=Aegis Legal

# AWS S3 (when ready - PRIVATE)
# AWS_ACCESS_KEY_ID=
# AWS_SECRET_ACCESS_KEY=
# AWS_S3_BUCKET=aegislegal-documents
# AWS_REGION=us-east-1

# OpenAI (when ready - PRIVATE)
# OPENAI_API_KEY=sk-...
# OPENAI_MODEL=gpt-4
```

---

## Why Two `.env` Files?

### Security Layers

| Variable | Frontend | Backend | Exposed to Browser? |
|----------|----------|---------|---------------------|
| `VITE_API_BASE_URL` | ✅ | ❌ | ✅ Yes (safe) |
| `VITE_STRIPE_PUBLISHABLE_KEY` | ✅ | ❌ | ✅ Yes (safe - public key) |
| `VITE_RECAPTCHA_SITE_KEY` | ✅ | ❌ | ✅ Yes (safe - site key) |
| `DATABASE_URL` | ❌ | ✅ | ❌ NO (secret) |
| `JWT_SECRET` | ❌ | ✅ | ❌ NO (secret) |
| `STRIPE_SECRET_KEY` | ❌ | ✅ | ❌ NO (secret) |
| `RECAPTCHA_SECRET_KEY` | ❌ | ✅ | ❌ NO (secret) |
| `SENDER_API_TOKEN` | ❌ | ✅ | ❌ NO (secret) |

### The Problem with Your Current Setup

Your root `.env` has:
```env
RECAPTCHA_SECRET_KEY=...        # ❌ EXPOSED! Should be backend only
SENDER_API_TOKEN=...            # ❌ EXPOSED! Should be backend only
STRIPE_SECRET_KEY=...           # ❌ EXPOSED! Should be backend only
```

Even though these don't have `VITE_*` prefix, they're in the frontend folder and could be accidentally exposed.

---

## How Vite Handles Environment Variables

### What Gets Exposed
```env
VITE_API_URL=http://localhost:8000    # ✅ Exposed (has VITE_ prefix)
API_URL=http://localhost:8000          # ❌ NOT exposed (no VITE_ prefix)
```

### In Your Code
```typescript
// Frontend (works)
console.log(import.meta.env.VITE_API_URL)  // ✅ "http://localhost:8000"

// Frontend (doesn't work)
console.log(import.meta.env.API_URL)       // ❌ undefined

// Backend (works)
console.log(process.env.API_URL)           // ✅ "http://localhost:8000"
```

---

## Recommended File Structure

```
app/
├── .env                          # Frontend public config
├── .env.example                  # Frontend template
├── .gitignore                    # Ignore .env files
├── src/                          # Frontend code
│   └── config/
│       └── env.ts               # Frontend env helper
│
└── backend/
    ├── .env                      # Backend private config
    ├── .env.example             # Backend template
    └── config/
        └── database.ts          # Backend uses process.env
```

---

## Best Practices

### ✅ DO
1. Keep backend secrets in `backend/.env`
2. Only use `VITE_*` prefix for frontend variables
3. Use `.env.example` files (without secrets) for templates
4. Add `.env` to `.gitignore`
5. Document which variables go where

### ❌ DON'T
1. Put backend secrets in frontend `.env`
2. Commit `.env` files to git
3. Use the same `.env` for frontend and backend
4. Expose API keys, database passwords, or JWT secrets to frontend
5. Forget to use `VITE_*` prefix for frontend variables

---

## Migration Steps

### Step 1: Clean Frontend `.env`
Remove all backend secrets from root `.env`:
```bash
# Remove these from frontend .env:
- RECAPTCHA_SECRET_KEY
- SENDER_API_TOKEN
- STRIPE_SECRET_KEY
- STRIPE_WEBHOOK_SECRET
```

### Step 2: Verify Backend `.env`
Ensure `backend/.env` has all secrets:
```bash
cd backend
cat .env  # Should have DATABASE_URL, JWT_SECRET, etc.
```

### Step 3: Update `.gitignore`
```gitignore
# Environment variables
.env
.env.local
.env.*.local
backend/.env
backend/.env.local
```

### Step 4: Create `.env.example` Files
```bash
# Frontend
cp .env .env.example
# Then remove actual values, keep structure

# Backend
cp backend/.env backend/.env.example
# Then remove actual values, keep structure
```

---

## Quick Reference

### Frontend Variables (Public)
```env
VITE_APP_NAME=Aegis Legal
VITE_APP_URL=http://localhost:5173
VITE_API_BASE_URL=http://localhost:8000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_RECAPTCHA_SITE_KEY=6LeIxAcT...
```

### Backend Variables (Private)
```env
DATABASE_URL=postgres://...
JWT_SECRET=secret
STRIPE_SECRET_KEY=sk_test_...
RECAPTCHA_SECRET_KEY=6LeIxAcT...
SENDER_API_TOKEN=eyJ0eXAi...
```

---

## Testing

### Verify Frontend Variables
```typescript
// In browser console
console.log(import.meta.env.VITE_API_BASE_URL)  // Should work
console.log(import.meta.env.JWT_SECRET)         // Should be undefined
```

### Verify Backend Variables
```typescript
// In backend code
console.log(process.env.DATABASE_URL)    // Should work
console.log(process.env.JWT_SECRET)      // Should work
```

---

## Summary

**Why separate `.env` files?**
1. **Security**: Backend secrets never exposed to browser
2. **Clarity**: Clear separation of public vs private config
3. **Deployment**: Can deploy frontend and backend separately
4. **Best Practice**: Industry standard for full-stack apps

**Current Issue**: Your root `.env` has backend secrets that should be in `backend/.env` only.

**Solution**: Move all secrets to `backend/.env` and keep only `VITE_*` variables in root `.env`.

---

**Next Steps**: 
1. Review and clean your root `.env`
2. Verify `backend/.env` has all secrets
3. Test that frontend can't access backend secrets
4. Create `.env.example` templates
