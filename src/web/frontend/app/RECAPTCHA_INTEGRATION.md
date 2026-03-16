# reCAPTCHA v3 Integration

## Overview
Complete reCAPTCHA v3 integration for bot protection on all forms (signup, login, contact, etc.) without user interaction.

## Features

### ✅ Implemented
- reCAPTCHA v3 (invisible, no user interaction)
- Automatic token generation
- Backend verification
- Score-based validation (0.0 - 1.0)
- Action-based verification
- Development mode bypass
- Environment variable configuration
- React hooks for easy integration
- Provider component for app-wide setup

### 🔐 Security
- Site key in frontend (public, safe)
- Secret key in backend only (never exposed)
- Score threshold configurable
- Action verification
- Hostname verification

## Configuration

### Environment Variables

**Frontend** (`.env`):
```env
VITE_RECAPTCHA_SITE_KEY=your_site_key_here
```

**Backend** (`.env`):
```env
RECAPTCHA_SECRET_KEY=your_secret_key_here
RECAPTCHA_SCORE_THRESHOLD=0.5
```

### Getting reCAPTCHA Keys

1. **Go to Google reCAPTCHA Admin**
   - Visit: https://www.google.com/recaptcha/admin

2. **Create New Site**
   - Label: Aegis Legal
   - reCAPTCHA type: **reCAPTCHA v3**
   - Domains: 
     - localhost (for development)
     - yourdomain.com (for production)

3. **Get Keys**
   - **Site Key**: Add to `VITE_RECAPTCHA_SITE_KEY`
   - **Secret Key**: Add to `RECAPTCHA_SECRET_KEY` (backend only)

### Test Keys (Development)

Google provides test keys that always pass:

```env
# Frontend
VITE_RECAPTCHA_SITE_KEY=6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI

# Backend
RECAPTCHA_SECRET_KEY=6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe
```

⚠️ **Note**: These are already configured in your `.env` file!

## Architecture

### Frontend Components

**1. reCAPTCHA Service** (`src/services/recaptcha.ts`)
- Loads reCAPTCHA script
- Generates tokens
- Calls backend for verification

**2. React Hook** (`src/hooks/useRecaptcha.ts`)
- Easy integration in components
- Loading states
- Error handling

**3. Provider Component** (`src/components/RecaptchaProvider.tsx`)
- Loads reCAPTCHA on app mount
- Wraps entire application

### Backend

**Verification Endpoint** (`backend/routes/recaptcha.routes.ts`)
- `POST /api/recaptcha/verify`
- Verifies token with Google
- Checks score threshold
- Validates action

## Usage

### 1. Wrap App with Provider

```typescript
// In main.tsx or App.tsx
import { RecaptchaProvider } from '@/components/RecaptchaProvider'

function App() {
  return (
    <RecaptchaProvider>
      {/* Your app components */}
    </RecaptchaProvider>
  )
}
```

### 2. Use in Components

```typescript
import { useRecaptcha } from '@/hooks/useRecaptcha'

function LoginForm() {
  const { verifyRecaptcha, isLoading } = useRecaptcha()

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Verify reCAPTCHA
    const result = await verifyRecaptcha('login')

    if (!result.success) {
      alert('Bot detected! Please try again.')
      return
    }

    // Proceed with login
    console.log('reCAPTCHA score:', result.score)
    // ... rest of login logic
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Verifying...' : 'Login'}
      </button>
    </form>
  )
}
```

### 3. Actions for Different Forms

Use specific actions for different forms:

```typescript
// Login form
await verifyRecaptcha('login')

// Signup form
await verifyRecaptcha('signup')

// Contact form
await verifyRecaptcha('contact')

// Password reset
await verifyRecaptcha('password_reset')

// Team invitation
await verifyRecaptcha('team_invite')
```

## API Reference

### Frontend Service

#### `recaptchaService.loadRecaptcha()`
Load reCAPTCHA script

```typescript
await recaptchaService.loadRecaptcha()
```

#### `recaptchaService.executeRecaptcha(action)`
Generate reCAPTCHA token

```typescript
const token = await recaptchaService.executeRecaptcha('login')
```

#### `recaptchaService.executeAndVerify(action)`
Generate token and verify in one call

```typescript
const result = await recaptchaService.executeAndVerify('login')
// { success: true, score: 0.9 }
```

### React Hook

#### `useRecaptcha()`
Hook for using reCAPTCHA in components

```typescript
const { 
  executeRecaptcha,  // Generate token
  verifyRecaptcha,   // Generate and verify
  isLoading,         // Loading state
  error              // Error message
} = useRecaptcha()
```

### Backend API

#### `POST /api/recaptcha/verify`

**Request:**
```json
{
  "token": "03AGdBq...",
  "action": "login"
}
```

**Response (Success):**
```json
{
  "success": true,
  "score": 0.9,
  "action": "login",
  "hostname": "localhost"
}
```

**Response (Failure):**
```json
{
  "success": false,
  "score": 0.3,
  "error": "Score too low",
  "message": "Suspicious activity detected"
}
```

## Score Interpretation

reCAPTCHA v3 returns a score from 0.0 to 1.0:

| Score | Interpretation | Action |
|-------|---------------|--------|
| 0.9 - 1.0 | Very likely human | Allow |
| 0.7 - 0.9 | Likely human | Allow |
| 0.5 - 0.7 | Neutral | Allow with caution |
| 0.3 - 0.5 | Suspicious | Challenge or block |
| 0.0 - 0.3 | Very likely bot | Block |

**Default Threshold**: 0.5 (configurable via `RECAPTCHA_SCORE_THRESHOLD`)

## Integration Examples

### Login Form

```typescript
const LoginScreen = () => {
  const { verifyRecaptcha, isLoading } = useRecaptcha()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    // Verify reCAPTCHA
    const recaptchaResult = await verifyRecaptcha('login')
    
    if (!recaptchaResult.success) {
      showToast('Security check failed. Please try again.', 'error')
      return
    }

    // Proceed with login
    const result = await loginUser(email, password)
    // ...
  }

  return (
    <form onSubmit={handleLogin}>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Verifying...' : 'Login'}
      </button>
    </form>
  )
}
```

### Signup Form

```typescript
const SignupScreen = () => {
  const { verifyRecaptcha } = useRecaptcha()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()

    // Verify reCAPTCHA
    const result = await verifyRecaptcha('signup')
    
    if (!result.success) {
      if (result.score && result.score < 0.3) {
        showToast('Bot detected! Account creation blocked.', 'error')
      } else {
        showToast('Security verification failed. Please try again.', 'error')
      }
      return
    }

    // Proceed with signup
    // ...
  }

  return <form onSubmit={handleSignup}>{/* ... */}</form>
}
```

### Contact Form

```typescript
const ContactForm = () => {
  const { verifyRecaptcha } = useRecaptcha()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const result = await verifyRecaptcha('contact')
    
    if (!result.success) {
      showToast('Please complete the security check', 'error')
      return
    }

    // Send contact form
    // ...
  }

  return <form onSubmit={handleSubmit}>{/* ... */}</form>
}
```

## Testing

### Test in Development

```bash
# 1. Start backend
cd backend
npm run dev

# 2. Start frontend
npm run dev

# 3. Test form submission
# reCAPTCHA will automatically verify
```

### Test API Endpoint

```bash
curl -X POST http://localhost:8000/api/recaptcha/verify \
  -H "Content-Type: application/json" \
  -d '{
    "token": "test_token",
    "action": "login"
  }'
```

### Development Mode

In development, if `RECAPTCHA_SECRET_KEY` is not set, the backend will:
- Allow all requests to pass
- Return score of 1.0
- Log warning message

This allows development without reCAPTCHA configuration.

## Troubleshooting

### reCAPTCHA Not Loading

**Problem**: Script fails to load

**Solutions**:
1. Check `VITE_RECAPTCHA_SITE_KEY` is set
2. Verify site key is correct
3. Check browser console for errors
4. Ensure domain is registered in reCAPTCHA admin

### Low Scores in Development

**Problem**: Getting low scores during testing

**Solutions**:
1. Use test keys (always return high scores)
2. Lower threshold: `RECAPTCHA_SCORE_THRESHOLD=0.3`
3. Test from different IP addresses
4. Clear browser cache

### Verification Failing

**Problem**: Backend verification fails

**Solutions**:
1. Check `RECAPTCHA_SECRET_KEY` is set
2. Verify secret key matches site key
3. Check backend logs for error details
4. Ensure action matches between frontend and backend

### CORS Errors

**Problem**: reCAPTCHA requests blocked by CORS

**Solution**: reCAPTCHA uses Google's servers, CORS should not be an issue. If you see CORS errors, check your backend CORS configuration.

## Security Best Practices

### ✅ DO

- Use reCAPTCHA v3 (invisible)
- Verify tokens on backend
- Use different actions for different forms
- Set appropriate score threshold
- Log suspicious activity
- Monitor reCAPTCHA analytics
- Rotate keys periodically

### ❌ DON'T

- Expose secret key in frontend
- Skip backend verification
- Use same action for all forms
- Set threshold too low (< 0.3)
- Trust client-side verification only
- Ignore low scores
- Hardcode keys in source code

## Monitoring

### reCAPTCHA Admin Console

View analytics at: https://www.google.com/recaptcha/admin

**Metrics Available**:
- Request volume
- Score distribution
- Action breakdown
- Domain statistics
- Error rates

### Application Logs

**Backend logs show**:
```
✅ reCAPTCHA verified: score 0.9, action login
⚠️  Low reCAPTCHA score: 0.3 (threshold: 0.5)
❌ reCAPTCHA verification failed: invalid-input-response
```

## Production Deployment

### Checklist

- [ ] Register production domain in reCAPTCHA admin
- [ ] Generate production keys
- [ ] Set `VITE_RECAPTCHA_SITE_KEY` in frontend env
- [ ] Set `RECAPTCHA_SECRET_KEY` in backend env
- [ ] Set appropriate `RECAPTCHA_SCORE_THRESHOLD`
- [ ] Test all forms
- [ ] Monitor reCAPTCHA analytics
- [ ] Set up alerts for high bot traffic

### Environment Setup

**Frontend** (Vercel/Netlify):
```env
VITE_RECAPTCHA_SITE_KEY=your_production_site_key
```

**Backend** (Server):
```env
RECAPTCHA_SECRET_KEY=your_production_secret_key
RECAPTCHA_SCORE_THRESHOLD=0.5
NODE_ENV=production
```

## Advanced Configuration

### Custom Score Thresholds

Different thresholds for different actions:

```typescript
// Backend
const thresholds = {
  login: 0.5,
  signup: 0.7,  // Higher threshold for signup
  contact: 0.3,  // Lower threshold for contact
  password_reset: 0.6
}

const threshold = thresholds[action] || 0.5
```

### Rate Limiting

Combine with rate limiting for extra protection:

```typescript
// Backend
import rateLimit from 'express-rate-limit'

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many attempts, please try again later'
})

router.post('/login', limiter, async (req, res) => {
  // Verify reCAPTCHA
  // Process login
})
```

### Fallback Handling

Handle reCAPTCHA failures gracefully:

```typescript
const result = await verifyRecaptcha('login')

if (!result.success) {
  if (result.score && result.score < 0.3) {
    // Definitely a bot - block
    return showError('Access denied')
  } else if (result.score && result.score < 0.5) {
    // Suspicious - add extra verification
    return showCaptchaChallenge()
  } else {
    // Network error or other issue - allow with logging
    logSuspiciousActivity()
    // Continue with caution
  }
}
```

## Resources

- [reCAPTCHA v3 Documentation](https://developers.google.com/recaptcha/docs/v3)
- [reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
- [Best Practices](https://developers.google.com/recaptcha/docs/v3#best_practices)

## Conclusion

✅ **reCAPTCHA v3 fully integrated**
✅ **Invisible bot protection**
✅ **Backend verification**
✅ **Score-based validation**
✅ **Easy React integration**
✅ **Production ready**

Your application is now protected against bots with invisible reCAPTCHA v3!
