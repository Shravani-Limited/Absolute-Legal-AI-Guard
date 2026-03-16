# Admin API Testing Guide

Quick reference for testing admin endpoints.

---

## 1. Login and Get Token

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@aegislegal.ai","password":"Admin123!"}'
```

**Save the token from the response!**

---

## 2. Set Token Variable

```bash
# Replace with your actual token
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 3. Test System Monitoring

### Get System Health
```bash
curl http://localhost:8000/api/admin/system/health \
  -H "Authorization: Bearer $TOKEN"
```

### Get System Statistics
```bash
curl http://localhost:8000/api/admin/stats \
  -H "Authorization: Bearer $TOKEN"
```

---

## 4. Test User Management

### Get All Users
```bash
curl http://localhost:8000/api/admin/users \
  -H "Authorization: Bearer $TOKEN"
```

### Get User by ID
```bash
# Replace USER_ID with actual user ID
curl http://localhost:8000/api/admin/users/USER_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Create Admin User
```bash
curl -X POST http://localhost:8000/api/admin/users/create-admin \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newadmin@aegislegal.ai",
    "password": "SecurePass123!",
    "name": "New Admin",
    "role": "ADMIN"
  }'
```

### Update User Role
```bash
# Replace USER_ID with actual user ID
curl -X PATCH http://localhost:8000/api/admin/users/USER_ID/role \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"role": "ADMIN"}'
```

### Update User Status
```bash
# Replace USER_ID with actual user ID
curl -X PATCH http://localhost:8000/api/admin/users/USER_ID/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "SUSPENDED"}'
```

### Delete User
```bash
# Replace USER_ID with actual user ID
curl -X DELETE http://localhost:8000/api/admin/users/USER_ID \
  -H "Authorization: Bearer $TOKEN"
```

---

## 5. Test Audit Logs

### Get All Audit Logs
```bash
curl http://localhost:8000/api/admin/audit-logs \
  -H "Authorization: Bearer $TOKEN"
```

### Filter by User
```bash
# Replace USER_ID with actual user ID
curl "http://localhost:8000/api/admin/audit-logs?userId=USER_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### Filter by Action
```bash
curl "http://localhost:8000/api/admin/audit-logs?action=USER_LOGIN" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 6. Test Pagination

### Get Users with Pagination
```bash
curl "http://localhost:8000/api/admin/users?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

### Search Users
```bash
curl "http://localhost:8000/api/admin/users?search=admin" \
  -H "Authorization: Bearer $TOKEN"
```

### Filter Users by Role
```bash
curl "http://localhost:8000/api/admin/users?role=SUPER_ADMIN" \
  -H "Authorization: Bearer $TOKEN"
```

### Filter Users by Status
```bash
curl "http://localhost:8000/api/admin/users?status=ACTIVE" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 7. Test Error Handling

### Unauthorized Access (No Token)
```bash
curl http://localhost:8000/api/admin/users
# Expected: 401 Unauthorized
```

### Invalid Token
```bash
curl http://localhost:8000/api/admin/users \
  -H "Authorization: Bearer invalid_token"
# Expected: 401 Unauthorized
```

### Insufficient Permissions
```bash
# Login as regular user first, then try to access admin endpoint
# Expected: 403 Forbidden
```

---

## 8. Pretty Print JSON (Optional)

Add `| jq` to any command for formatted output:

```bash
curl http://localhost:8000/api/admin/users \
  -H "Authorization: Bearer $TOKEN" | jq
```

---

## Quick Test Script

Save this as `test-admin-api.sh`:

```bash
#!/bin/bash

# Login and get token
echo "🔐 Logging in..."
RESPONSE=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@aegislegal.ai","password":"Admin123!"}')

TOKEN=$(echo $RESPONSE | jq -r '.token')

if [ "$TOKEN" = "null" ]; then
  echo "❌ Login failed"
  exit 1
fi

echo "✅ Login successful"
echo ""

# Test system health
echo "🏥 Testing system health..."
curl -s http://localhost:8000/api/admin/system/health \
  -H "Authorization: Bearer $TOKEN" | jq
echo ""

# Test users endpoint
echo "👥 Testing users endpoint..."
curl -s http://localhost:8000/api/admin/users \
  -H "Authorization: Bearer $TOKEN" | jq
echo ""

# Test stats endpoint
echo "📊 Testing stats endpoint..."
curl -s http://localhost:8000/api/admin/stats \
  -H "Authorization: Bearer $TOKEN" | jq
echo ""

# Test audit logs
echo "📝 Testing audit logs..."
curl -s http://localhost:8000/api/admin/audit-logs \
  -H "Authorization: Bearer $TOKEN" | jq
echo ""

echo "✅ All tests complete!"
```

Make it executable:
```bash
chmod +x test-admin-api.sh
./test-admin-api.sh
```

---

## Credentials

- **Email:** admin@aegislegal.ai
- **Password:** Admin123!
- **Role:** SUPER_ADMIN

---

**Last Updated:** February 15, 2026
