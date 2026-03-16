# reCAPTCHA Configuration - Fixed ✅

**Date:** February 15, 2026  
**Status:** ✅ Configuration Fixed  

---

## Issues Fixed

### ❌ Before (WRONG)

**Frontend .env:**
```env
VITE_RECAPTCHA_SITE_KEY=6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI
RECAPTCHA_SECRET_KEY=6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe  ❌ SECRET IN FRONTEND!
```

**Backend .env:**
```env
RECAPTCHA_SECRET_KEY="6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe"
VITE_RECAPTCHA_SITE_KEY=6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI  ❌ FRONTEND VAR IN BACKEND!
```

### ✅ After (CORRECT)

**Frontend .env:**
```env
# Only the SITE key (public, safe to expose)
VITE_RECAPTCHA_SITE_KEY=6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI
```

**Backend .env:**
```env
# Only the SECRET key (private, never expose)
RECAPTCHA_SECRET_KEY="6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe"
RECAPTCHA_SCORE_THRESHOLD="0.5"
```

---

## Why Backend Verification is Essential 🔒

### Question: Do we really need reCAPTCHA on backend?

**Answer: YES, ABSOLUTELY!**

### Why?

1. **Frontend is NOT secure**
   - Anyone can open DevTools and bypass frontend checks
   - Tokens can be stolen or faked
   - JavaScript can be disabled

2. **Backend is the ONLY security checkpoint**
   - Backend verifies token with Google's servers
   - Backend checks the score (0.0 = bot, 1.0 = human)
   - Backend makes the final allow/deny decision

3. **Without backend verification, reCAPTCHA is useless**
   - Bots can submit forms directly to your API
   - Automated attacks will succeed
   - Your endpoints are unprotected

### How reCAPTCHA v3 Works:

```
┌─────────┐         ┌─────────┐         ┌────────────┐
│ Browser │         │ Backend │         │   Google   │
└────┬────┘         └────┬────┘         └─────┬──────┘
     │                   │                     │
     │ 1. Load page      │                     │
     │◄──────────────────┤                     │
     │                   │                     │
     │ 2. Generate token │                     │
     ├──────────────────────────────────────►  │
     │                   │                     │
     │ 3. Return token   │                     │
     │◄──────────────────────────────────────┤ │
     │                   │                     │
     │ 4. Submit form    │                     │
     │   + token         │                     │
     ├──────────────────►│                     │
     │                   │                     │
     │                   │ 5. Verify token     │
     │                   ├────────────────────►│
     │                   │                     │
     │                   │ 6. Return score     │
     │                   │◄────────────────────┤
     │                   │                     │
     │                   │ 7. Check score      │
     │                   │    (>= 0.5?)        │
     │                   │                     │
     │ 8. Allow/Deny     │                     │
     │◄──────────────────┤                     │
     │                   │                     │
```

**Key Point:** Steps 5-7 happen on YOUR backend, not the browser!

---

## Current Configuration Status

### ✅ What's Working

1. **Frontend Service** (`src/services/recaptcha.ts`)
   - Loads reCAPTCHA script
   - Generates tokens
   - Sends to backend for verification

2. **Backend Verification** (`backend/routes/recaptcha.routes.ts`)
   - Receives tokens from frontend
   - Verifies with Google
   - Checks score against threshold
   - Returns allow/deny decision

3. **Environment Variables**
   - Frontend: Only has SITE key (public)
   - Backend: Only has SECRET key (private)

### ⚠️ Using Test Keys

**Current keys are Google's test keys:**
- Site Key: `6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI`
- Secret Key: `6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe`

**These keys:**
- ✅ Always pass verification (good for testing)
- ❌ Don't provide real bot protection
- ❌ Must be replaced for production

---

## Get Real reCAPTCHA Keys

### Step 1: Register Your Site

1. Go to: https://www.google.com/recaptcha/admin
2. Click "+" to add a new site
3. Fill in the form:
   - **Label:** Aegis Legal
   - **reCAPTCHA type:** reCAPTCHA v3
   - **Domains:** 
     - `localhost` (for development)
     - `aegislegal.ai` (for production)
     - `www.aegislegal.ai` (for production)
   - **Accept terms** and submit

### Step 2: Get Your Keys

You'll receive:
- **Site Key** (starts with `6L...`) - Public, goes in frontend
- **Secret Key** (starts with `6L...`) - Private, goes in backend

### Step 3: Update Environment Variables

**Frontend `.env`:**
```env
VITE_RECAPTCHA_SITE_KEY=6LcYourRealSiteKeyHere
```

**Backend `.env`:**
```env
RECAPTCHA_SECRET_KEY="6LcYourRealSecretKeyHere"
RECAPTCHA_SCORE_THRESHOLD="0.5"
```

---

## Score Threshold Configuration

### What is the Score?

reCAPTCHA v3 returns a score from 0.0 to 1.0:
- **1.0** = Very likely human
- **0.5** = Neutral
- **0.0** = Very likely bot

### Recommended Thresholds

```env
# Strict (fewer bots, might block some humans)
RECAPTCHA_SCORE_THRESHOLD="0.7"

# Balanced (recommended)
RECAPTCHA_SCORE_THRESHOLD="0.5"

# Lenient (more humans, might allow some bots)
RECAPTCHA_SCORE_THRESHOLD="0.3"
```

### Where to Set Threshold

**Backend `.env` only:**
```env
RECAPTCHA_SCORE_THRESHOLD="0.5"
```

The backend checks this in `backend/routes/recaptcha.routes.ts`:
```typescript
const threshold = parseFloat(process.env.RECAPTCHA_SCORE_THRESHOLD || '0.5')
if (score < threshold) {
  return res.json({
    success: false,
    score,
    message: `Score ${score} below threshold ${threshold}`
  })
}
```

---

## Testing reCAPTCHA

### Test with Current Keys (Development)

```bash
# 1. Start backend
cd backend
npm run dev

# 2. Start frontend
cd ..
npm run dev

# 3. Open browser
http://localhost:5173

# 4. Try submitting a form
# - Should see reCAPTCHA badge in bottom-right
# - Should generate token
# - Should verify successfully (test keys always pass)
```

### Test Backend Verification Directly

```bash
# Generate a token from frontend, then:
curl -X POST http://localhost:8000/api/recaptcha/verify \
  -H "Content-Type: application/json" \
  -d '{
    "token": "YOUR_TOKEN_HERE",
    "action": "login"
  }'

# Response:
{
  "success": true,
  "score": 0.9,
  "action": "login"
}
```

---

## Security Best Practices

### ✅ DO

1. **Keep secret key in backend only**
   - Never in frontend code
   - Never in version control (use .env)
   - Never in client-side JavaScript

2. **Verify on backend**
   - Always verify tokens server-side
   - Check score against threshold
   - Validate action matches

3. **Use HTTPS in production**
   - reCAPTCHA requires HTTPS
   - Tokens are sensitive

4. **Monitor scores**
   - Log scores for analysis
   - Adjust threshold based on data
   - Watch for patterns

### ❌ DON'T

1. **Don't trust frontend**
   - Frontend can be bypassed
   - Always verify on backend

2. **Don't expose secret key**
   - Never in frontend .env
   - Never in client code
   - Never in public repos

3. **Don't skip verification**
   - Even if frontend passes
   - Backend must verify

4. **Don't use same keys everywhere**
   - Different keys for dev/prod
   - Different keys per domain

---

## Integration with Forms

### Example: Login Form

**Frontend:**
```typescript
import { recaptchaService } from '@/services/recaptcha'

async function handleLogin(email: string, password: string) {
  // 1. Generate reCAPTCHA token
  const token = await recaptchaService.executeRecaptcha('login')
  
  // 2. Send to backend with form data
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      password,
      recaptchaToken: token  // Include token
    })
  })
  
  // 3. Handle response
  if (response.ok) {
    // Login successful
  } else {
    // Login failed (might be low reCAPTCHA score)
  }
}
```

**Backend:**
```typescript
// backend/controllers/auth.controller.ts
export const login = async (req: Request, res: Response) => {
  const { email, password, recaptchaToken } = req.body
  
  // 1. Verify reCAPTCHA first
  if (recaptchaToken) {
    const verification = await verifyRecaptcha(recaptchaToken, 'login')
    
    if (!verification.success || verification.score < 0.5) {
      return res.status(403).json({
        error: 'reCAPTCHA verification failed'
      })
    }
  }
  
  // 2. Continue with login logic
  // ...
}
```

---

## Troubleshooting

### Issue: "reCAPTCHA not configured"

**Solution:** Check environment variables
```bash
# Frontend
echo $VITE_RECAPTCHA_SITE_KEY

# Backend
echo $RECAPTCHA_SECRET_KEY
```

### Issue: "Verification failed"

**Possible causes:**
1. Wrong secret key
2. Token expired (valid for 2 minutes)
3. Token already used
4. Domain mismatch

**Solution:** Check backend logs for error codes

### Issue: "Score too low"

**Possible causes:**
1. Actual bot detected
2. Threshold too high
3. Suspicious behavior

**Solution:** 
- Lower threshold temporarily
- Check user behavior
- Review reCAPTCHA admin console

---

## Production Checklist

### Before Deploying

- [ ] Get real reCAPTCHA keys from Google
- [ ] Update frontend .env with real SITE key
- [ ] Update backend .env with real SECRET key
- [ ] Add production domain to reCAPTCHA admin
- [ ] Test on staging environment
- [ ] Set appropriate score threshold
- [ ] Enable HTTPS
- [ ] Monitor reCAPTCHA admin console
- [ ] Set up alerts for high bot traffic

### After Deploying

- [ ] Verify reCAPTCHA badge appears
- [ ] Test form submissions
- [ ] Check backend logs for verification
- [ ] Monitor scores in reCAPTCHA admin
- [ ] Adjust threshold if needed

---

## Summary

### ✅ Configuration Fixed

1. **Frontend .env** - Only has SITE key (public)
2. **Backend .env** - Only has SECRET key (private)
3. **Backend verification** - Essential for security
4. **Test keys** - Working for development

### ⏳ Next Steps

1. Get real reCAPTCHA keys for production
2. Update environment variables
3. Test thoroughly
4. Deploy with confidence

### 🔒 Security

- Backend verification is **MANDATORY**
- Frontend alone is **NOT SECURE**
- Secret key must **NEVER** be exposed
- Always verify tokens server-side

---

**Status:** ✅ Configuration Fixed  
**Security:** 🔒 Backend Verification Required  
**Production:** ⏳ Need Real Keys  
**Last Updated:** February 15, 2026

