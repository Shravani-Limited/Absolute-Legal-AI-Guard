# Aegis Legal Backend

Backend API server with email integration using Sender.net.

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Create `.env` file in the backend directory:

```env
# Server Configuration
PORT=8000
NODE_ENV=development

# Sender.net Email Configuration
SENDER_API_TOKEN=your_sender_api_token_here
SENDER_FROM_EMAIL=noreply@aegislegal.ai
SENDER_FROM_NAME=Aegis Legal

# Frontend URL (for CORS)
VITE_APP_URL=http://localhost:5173
```

### 3. Start Development Server

```bash
npm run dev
```

Server will start on `http://localhost:8000`

## API Endpoints

### Health Check
```
GET /health
```

Returns server status and configuration.

### Email Endpoints

All email endpoints are under `/api/email`:

- `POST /api/email/welcome` - Send welcome email
- `POST /api/email/subscription-confirmation` - Send subscription confirmation
- `POST /api/email/subscription-cancellation` - Send cancellation notice
- `POST /api/email/invoice-receipt` - Send invoice receipt
- `POST /api/email/team-invitation` - Send team invitation
- `POST /api/email/password-reset` - Send password reset
- `POST /api/email/compliance-alert` - Send compliance alert

See [EMAIL_INTEGRATION.md](../EMAIL_INTEGRATION.md) for detailed API documentation.

## Project Structure

```
backend/
├── services/
│   └── email.service.ts    # Email service with Sender.net integration
├── routes/
│   └── email.routes.ts     # Email API routes
├── server.example.ts       # Example server setup
├── package.json            # Dependencies
└── README.md              # This file
```

## Testing

### Test Health Endpoint

```bash
curl http://localhost:8000/health
```

### Test Email Sending

```bash
curl -X POST http://localhost:8000/api/email/welcome \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User"
  }'
```

## Production Deployment

### Build

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Environment Variables

Set these in your production environment:

```env
NODE_ENV=production
PORT=8000
SENDER_API_TOKEN=your_production_token
SENDER_FROM_EMAIL=noreply@yourdomain.com
SENDER_FROM_NAME=Your Company
VITE_APP_URL=https://yourdomain.com
```

## Security

- API token is never exposed to frontend
- CORS configured for specific origin
- Input validation on all endpoints
- Error messages sanitized in production

## Monitoring

Check logs for email sending status:

```bash
# Development
npm run dev

# Production
pm2 logs
```

## Support

See [EMAIL_INTEGRATION.md](../EMAIL_INTEGRATION.md) for complete documentation.
