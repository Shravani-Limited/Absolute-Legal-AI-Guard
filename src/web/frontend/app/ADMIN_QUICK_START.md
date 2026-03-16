# Admin System - Quick Start Guide

**Status:** ✅ OPERATIONAL  
**Last Updated:** February 15, 2026

---

## 🚀 Quick Start (3 Steps)

### 1. Start Backend
```bash
cd backend
npm run dev
```
✅ Server running on http://localhost:8000

### 2. Start Frontend
```bash
npm run dev
```
✅ Frontend running on http://localhost:5173

### 3. Login as Admin
```
Email: admin@aegislegal.ai
Password: Admin123!
```
✅ Click "Admin" in navigation

---

## 📊 What You Get

### Real-Time Dashboard
- System health status
- Uptime metrics
- CPU, memory, storage usage
- Active users count
- User management table
- Audit logs

### Live Data From
- PostgreSQL database
- Real user accounts
- Actual system metrics
- Login history
- Admin actions log

---

## 🔑 Admin Credentials

```
Email: admin@aegislegal.ai
Password: Admin123!
Role: SUPER_ADMIN
```

---

## 📡 API Endpoints

### System Monitoring
```bash
GET /api/admin/system/health    # System metrics
GET /api/admin/stats            # Statistics
```

### User Management
```bash
GET    /api/admin/users         # List users
GET    /api/admin/users/:id     # User details
POST   /api/admin/users/create-admin  # Create admin
PATCH  /api/admin/users/:id/role      # Update role
PATCH  /api/admin/users/:id/status    # Update status
DELETE /api/admin/users/:id     # Delete user
```

### Audit Logs
```bash
GET /api/admin/audit-logs       # View logs
```

---

## 🧪 Quick Test

```bash
# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@aegislegal.ai","password":"Admin123!"}'

# Get system health (use token from login)
curl http://localhost:8000/api/admin/system/health \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📁 Key Files

### Backend
```
backend/controllers/admin.controller.ts  # API logic
backend/routes/admin.routes.ts           # Routes
backend/scripts/create-super-admin.ts    # Create admin
```

### Frontend
```
src/services/admin.ts                    # API service
src/App.tsx                              # AdminView component
```

---

## 🔧 Common Commands

```bash
# Create super admin
cd backend && npx ts-node scripts/create-super-admin.ts

# Run migrations
cd backend && npx prisma migrate dev

# Generate Prisma client
cd backend && npx prisma generate

# Check database
cd backend && npx prisma studio
```

---

## 📚 Full Documentation

1. **ADMIN_IMPLEMENTATION_FINAL_SUMMARY.md** - Complete overview
2. **ADMIN_BACKEND_IMPLEMENTATION.md** - Backend API reference
3. **FRONTEND_ADMIN_INTEGRATION_COMPLETE.md** - Frontend guide
4. **backend/ADMIN_API_TESTING.md** - API testing examples

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check database connection
cd backend && npx prisma db execute --stdin <<< "SELECT 1;"

# Regenerate Prisma client
cd backend && npx prisma generate
```

### Frontend shows error
```bash
# Check backend is running
curl http://localhost:8000/health

# Check environment variables
cat .env | grep VITE_API_BASE_URL
```

### Can't login
```bash
# Verify admin user exists
cd backend && npx prisma studio
# Look for admin@aegislegal.ai in users table
```

---

## ✅ Success Indicators

- ✅ Backend shows "Server ready to accept connections"
- ✅ Frontend loads without errors
- ✅ Login works with admin credentials
- ✅ Admin dashboard shows real data
- ✅ System health cards display metrics
- ✅ User table shows database users

---

## 🎯 Next Steps

1. Change admin password in production
2. Add more admin users if needed
3. Configure email notifications
4. Set up monitoring alerts
5. Review audit logs regularly

---

**Need Help?** Check the full documentation files listed above.

**Status:** ✅ READY TO USE
