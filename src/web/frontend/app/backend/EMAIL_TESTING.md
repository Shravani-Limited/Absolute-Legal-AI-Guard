# Email Service Testing Guide

## Quick Test via API Endpoints

### 1. Test Welcome Email
```bash
curl -X POST http://localhost:3001/api/email/welcome \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "name": "Test User"
  }'
```

### 2. Test Password Reset Email
```bash
curl -X POST http://localhost:3001/api/email/password-reset \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "name": "Test User",
    "resetUrl": "https://aegislegal.ai/reset-password?token=test123"
  }'
```

### 3. Test Subscription Confirmation
```bash
curl -X POST http://localhost:3001/api/email/subscription-confirmation \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "name": "Test User",
    "plan": "Professional",
    "amount": "£49",
    "billingPeriod": "monthly",
    "nextBillingDate": "March 16, 2026"
  }'
```

### 4. Test Compliance Alert
```bash
curl -X POST http://localhost:3001/api/email/compliance-alert \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "name": "Test User",
    "alertTitle": "New ICO Guidance Published",
    "alertDescription": "The ICO has published new guidance on data protection impact assessments.",
    "severity": "medium",
    "actionUrl": "https://aegislegal.ai/dashboard"
  }'
```

### 5. Test Team Invitation
```bash
curl -X POST http://localhost:3001/api/email/team-invitation \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "inviterName": "John Doe",
    "role": "Editor",
    "inviteUrl": "https://aegislegal.ai/invite/accept?token=abc123"
  }'
```

### 6. Test Invoice Receipt
```bash
curl -X POST http://localhost:3001/api/email/invoice-receipt \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "name": "Test User",
    "invoiceId": "INV-2026-001",
    "amount": "£49.00",
    "description": "Professional Plan - Monthly Subscription",
    "date": "February 16, 2026",
    "downloadUrl": "https://aegislegal.ai/invoices/download/INV-2026-001"
  }'
```

## Using the Test Script

Run the automated test script:

```bash
cd backend
node scripts/test-email.js your-email@example.com
```

This will send 3 test emails:
1. Welcome email
2. Password reset email
3. Compliance alert email

## Expected Response

### Success Response:
```json
{
  "success": true,
  "message": "Welcome email sent"
}
```

### Error Response:
```json
{
  "error": "Failed to send email: Unauthorized"
}
```

## Troubleshooting

### Issue: "SENDER_API_TOKEN not configured"
**Solution:** Check that `.env` file has `SENDER_API_TOKEN` set

### Issue: "Failed to send email: Unauthorized"
**Solution:** 
- Verify API token is correct in Sender.net dashboard
- Check token hasn't expired
- Ensure token has proper permissions

### Issue: Emails not arriving
**Solution:**
- Check spam/junk folder
- Verify sender domain is authenticated in Sender.net
- Check Sender.net dashboard for delivery status
- Verify recipient email is valid

### Issue: "Invalid email format"
**Solution:** Ensure email follows format: user@domain.com

## Production Checklist

Before deploying to production:

- [ ] Verify Sender.net API token is active
- [ ] Add and verify custom domain in Sender.net
- [ ] Set up SPF record: `v=spf1 include:_spf.sender.net ~all`
- [ ] Set up DKIM in Sender.net dashboard
- [ ] Set up DMARC record: `v=DMARC1; p=quarantine; rua=mailto:dmarc@aegislegal.ai`
- [ ] Update `SENDER_FROM_EMAIL` to use verified domain
- [ ] Test all email templates
- [ ] Monitor deliverability in Sender.net dashboard
- [ ] Set up email bounce/complaint handling
- [ ] Configure email rate limits if needed

## Monitoring

Check email logs in backend console:
- `✅ Email sent successfully: user@example.com` - Success
- `Email sending failed: <error>` - Failure

Check Sender.net dashboard:
- View sent emails
- Monitor delivery rates
- Check bounce/complaint rates
- View email analytics

## Support

- Sender.net Documentation: https://sender.net/api
- Sender.net Support: https://sender.net/support
- API Status: https://status.sender.net
