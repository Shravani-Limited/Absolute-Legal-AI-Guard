# Email Integration with Sender.net

## Overview
Complete email communication system using Sender.net API for all types of notifications and transactional emails.

## Features Implemented

### ✅ Email Types

1. **Welcome Email**
   - Sent when user signs up
   - Includes getting started guide
   - Links to dashboard

2. **Subscription Confirmation**
   - Sent when subscription is activated
   - Shows plan details and billing info
   - Link to manage subscription

3. **Subscription Cancellation**
   - Sent when subscription is cancelled
   - Shows access end date
   - Option to reactivate

4. **Invoice Receipt**
   - Sent after successful payment
   - Includes invoice details
   - Download link for PDF

5. **Team Invitation**
   - Sent when inviting team members
   - Includes role information
   - Invitation acceptance link

6. **Password Reset**
   - Sent when user requests password reset
   - Secure reset link with expiration
   - Security warnings

7. **Compliance Alerts**
   - Sent for regulatory updates
   - Severity-based styling
   - Action links

## Configuration

### Environment Variables

**Backend Only** (Never expose in frontend):

```env
SENDER_API_TOKEN=your_sender_api_token_here
SENDER_FROM_EMAIL=noreply@aegislegal.ai
SENDER_FROM_NAME=Aegis Legal
```

⚠️ **Important**: These variables should NOT have the `VITE_` prefix as they are backend-only.

### Getting Sender.net API Token

1. Sign up at [sender.net](https://www.sender.net/)
2. Go to Settings → API
3. Generate new API token
4. Copy token to `.env` file

## Architecture

### Backend Service
**File**: `backend/services/email.service.ts`

- Handles all email sending logic
- Uses Sender.net API v2
- Includes HTML email templates
- Error handling and logging

### Backend Routes
**File**: `backend/routes/email.routes.ts`

- REST API endpoints for each email type
- Request validation
- Error responses

### Frontend Service
**File**: `src/services/email.ts`

- Calls backend API endpoints
- Type-safe interfaces
- Error handling

## API Endpoints

### POST /api/email/welcome
Send welcome email to new user

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Welcome email sent"
}
```

### POST /api/email/subscription-confirmation
Send subscription confirmation

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "plan": "Pro",
  "amount": "£29",
  "billingPeriod": "monthly",
  "nextBillingDate": "2024-03-15"
}
```

### POST /api/email/subscription-cancellation
Send cancellation notification

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "plan": "Pro",
  "accessUntil": "2024-03-15"
}
```

### POST /api/email/invoice-receipt
Send invoice receipt

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "invoiceId": "INV-001",
  "amount": "£29.00",
  "description": "Pro Plan - Monthly",
  "date": "2024-02-15",
  "downloadUrl": "https://..."
}
```

### POST /api/email/team-invitation
Send team invitation

**Request:**
```json
{
  "email": "newmember@example.com",
  "inviterName": "John Doe",
  "role": "Editor",
  "inviteUrl": "https://aegislegal.ai/invite/abc123"
}
```

### POST /api/email/password-reset
Send password reset link

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "resetUrl": "https://aegislegal.ai/reset/token123"
}
```

### POST /api/email/compliance-alert
Send compliance alert

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "alertTitle": "New ICO Guidance",
  "alertDescription": "Important update on AI data scraping",
  "severity": "high",
  "actionUrl": "https://aegislegal.ai/alerts/123"
}
```

## Usage Examples

### Frontend Integration

```typescript
import emailService from '@/services/email'

// Send welcome email after signup
const result = await emailService.sendWelcomeEmail({
  email: user.email,
  name: user.name
})

if (result.success) {
  console.log('Welcome email sent!')
}

// Send subscription confirmation
await emailService.sendSubscriptionConfirmation({
  email: user.email,
  name: user.name,
  plan: 'Pro',
  amount: '£29',
  billingPeriod: 'monthly',
  nextBillingDate: '2024-03-15'
})

// Send invoice receipt
await emailService.sendInvoiceReceipt({
  email: user.email,
  name: user.name,
  invoiceId: 'INV-001',
  amount: '£29.00',
  description: 'Pro Plan - Monthly',
  date: '2024-02-15'
})
```

### Backend Integration

```typescript
import { emailService } from './services/email.service'

// In your signup handler
await emailService.sendWelcomeEmail({
  email: user.email,
  name: user.name
})

// In your subscription handler
await emailService.sendSubscriptionConfirmation({
  email: user.email,
  name: user.name,
  plan: subscription.plan,
  amount: subscription.amount,
  billingPeriod: subscription.billingPeriod,
  nextBillingDate: subscription.nextBillingDate
})
```

## Email Templates

All emails include:
- Professional HTML design
- Responsive layout
- Brand colors (emerald green)
- Clear call-to-action buttons
- Footer with unsubscribe info
- Mobile-friendly design

### Template Structure

```html
<!DOCTYPE html>
<html>
<head>
  <style>
    /* Inline CSS for email compatibility */
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <!-- Gradient header with title -->
    </div>
    <div class="content">
      <!-- Email content -->
      <!-- CTA button -->
    </div>
    <div class="footer">
      <!-- Copyright and unsubscribe -->
    </div>
  </div>
</body>
</html>
```

## Testing

### Test Email Sending

```bash
# Using curl
curl -X POST http://localhost:8000/api/email/welcome \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User"
  }'
```

### Test in Development

```typescript
// In your component
const testEmail = async () => {
  const result = await emailService.sendWelcomeEmail({
    email: 'your-email@example.com',
    name: 'Test User'
  })
  console.log(result)
}
```

## Sender.net API Details

### Base URL
```
https://api.sender.net/v2
```

### Authentication
```
Authorization: Bearer YOUR_API_TOKEN
```

### Rate Limits
- Free plan: 2,500 emails/month
- Paid plans: Higher limits
- Check Sender.net dashboard for your limits

### Email Tracking
Sender.net automatically tracks:
- Email opens
- Link clicks
- Bounces
- Unsubscribes

View analytics in Sender.net dashboard.

## Error Handling

### Common Errors

1. **Invalid API Token**
   ```json
   {
     "success": false,
     "error": "Failed to send email: Unauthorized"
   }
   ```

2. **Invalid Email Address**
   ```json
   {
     "success": false,
     "error": "Invalid email address"
   }
   ```

3. **Rate Limit Exceeded**
   ```json
   {
     "success": false,
     "error": "Rate limit exceeded"
   }
   ```

### Error Logging

All errors are logged to console:
```typescript
console.error('Email service error:', error)
```

## Security

### Best Practices

1. **API Token Security**
   - Never expose in frontend code
   - Store in backend environment variables only
   - Rotate regularly

2. **Email Validation**
   - Validate email format before sending
   - Check for disposable email domains
   - Verify user owns email (confirmation link)

3. **Content Security**
   - Sanitize user-generated content
   - Escape HTML in dynamic content
   - Use HTTPS for all links

4. **Privacy**
   - Include unsubscribe link
   - Respect user preferences
   - GDPR compliant

## Monitoring

### Check Email Status

1. **Sender.net Dashboard**
   - View sent emails
   - Check delivery status
   - See open/click rates

2. **Application Logs**
   - Check backend logs for errors
   - Monitor API response times
   - Track email sending patterns

### Metrics to Monitor

- Email delivery rate
- Open rate
- Click-through rate
- Bounce rate
- Unsubscribe rate

## Troubleshooting

### Emails Not Sending

1. **Check API Token**
   ```bash
   echo $SENDER_API_TOKEN
   ```

2. **Verify Backend is Running**
   ```bash
   curl http://localhost:8000/health
   ```

3. **Check Sender.net Status**
   - Visit [status.sender.net](https://status.sender.net)

4. **Review Logs**
   ```bash
   # Backend logs
   tail -f backend/logs/error.log
   ```

### Emails Going to Spam

1. **Verify Domain**
   - Add SPF record
   - Add DKIM record
   - Add DMARC record

2. **Improve Content**
   - Avoid spam trigger words
   - Include unsubscribe link
   - Use proper HTML structure

3. **Warm Up Domain**
   - Start with low volume
   - Gradually increase
   - Monitor bounce rates

## Production Deployment

### Checklist

- [ ] Set production API token
- [ ] Configure from email address
- [ ] Verify domain authentication
- [ ] Test all email types
- [ ] Set up monitoring
- [ ] Configure error alerts
- [ ] Review email templates
- [ ] Test spam score
- [ ] Set up unsubscribe handling
- [ ] Configure bounce handling

### Environment Setup

```env
# Production
SENDER_API_TOKEN=your_production_token
SENDER_FROM_EMAIL=noreply@yourdomain.com
SENDER_FROM_NAME=Your Company Name
```

## Future Enhancements

### Planned Features

1. **Email Templates Management**
   - Store templates in database
   - Admin UI for editing
   - A/B testing

2. **Email Scheduling**
   - Schedule emails for later
   - Drip campaigns
   - Automated sequences

3. **Advanced Analytics**
   - Custom tracking
   - Conversion tracking
   - Revenue attribution

4. **Personalization**
   - Dynamic content
   - User segmentation
   - Behavioral triggers

## Support

### Resources

- [Sender.net API Docs](https://api.sender.net/)
- [Email Best Practices](https://www.sender.net/blog/)
- [GDPR Compliance](https://www.sender.net/gdpr/)

### Contact

- Email: support@aegislegal.ai
- Documentation: This file
- API Status: [status.sender.net](https://status.sender.net)

## Conclusion

✅ Complete email system implemented
✅ All email types covered
✅ Professional templates
✅ Error handling
✅ Security best practices
✅ Production ready

The email integration is fully functional and ready for production use!
