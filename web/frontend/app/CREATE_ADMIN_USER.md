# Create Admin User - Quick Guide

## Problem
You're getting "No account found with this email address" because no users exist yet.

## Solution: Create Admin User via Browser Console

### Method 1: Quick Admin Creation (Recommended)

1. **Open your browser** at http://localhost:5173
2. **Open Developer Console** (F12 or Right-click → Inspect → Console)
3. **Paste this code** and press Enter:

```javascript
// Create admin user
const adminUser = {
  id: 'admin-' + Date.now(),
  name: 'Admin User',
  email: 'admin@aegislegal.ai',
  password: 'Admin123!',
  createdAt: new Date().toISOString(),
  role: 'Admin',
  status: 'Active',
  lastActive: new Date().toISOString()
};

// Save to localStorage
const users = JSON.parse(localStorage.getItem('aegis_users') || '[]');
users.push(adminUser);
localStorage.setItem('aegis_users', JSON.stringify(users));

console.log('✅ Admin user created!');
console.log('Email:', adminUser.email);
console.log('Password:', adminUser.password);
```

4. **Refresh the page** (F5)
5. **Login with:**
   - Email: `admin@aegislegal.ai`
   - Password: `Admin123!`

---

### Method 2: Use Signup Form

1. Go to http://localhost:5173
2. Click "Sign Up" or "Create Account"
3. Fill in the form:
   - Name: Admin User
   - Email: admin@aegislegal.ai
   - Password: Admin123!
4. Submit the form
5. You'll be automatically logged in

---

### Method 3: Create Multiple Users

```javascript
// Create multiple users at once
const users = [
  {
    id: 'admin-' + Date.now(),
    name: 'Admin User',
    email: 'admin@aegislegal.ai',
    password: 'Admin123!',
    createdAt: new Date().toISOString(),
    role: 'Admin',
    status: 'Active',
    lastActive: new Date().toISOString()
  },
  {
    id: 'user-' + Date.now(),
    name: 'Test User',
    email: 'user@example.com',
    password: 'User123!',
    createdAt: new Date().toISOString(),
    role: 'Viewer',
    status: 'Active',
    lastActive: new Date().toISOString()
  }
];

// Save to localStorage
localStorage.setItem('aegis_users', JSON.stringify(users));

console.log('✅ Users created!');
users.forEach(u => console.log(`- ${u.email} / ${u.password}`));
```

---

### Method 4: Check Existing Users

To see if users already exist:

```javascript
// Check existing users
const users = JSON.parse(localStorage.getItem('aegis_users') || '[]');
console.log('Existing users:', users);
console.table(users.map(u => ({ email: u.email, role: u.role, status: u.status })));
```

---

### Method 5: Delete All Users (Reset)

If you need to start fresh:

```javascript
// Delete all users
localStorage.removeItem('aegis_users');
localStorage.removeItem('aegis_session');
console.log('✅ All users deleted. Refresh the page.');
```

---

## Default Admin Credentials

After running Method 1, use these credentials:

```
Email: admin@aegislegal.ai
Password: Admin123!
```

---

## Important Notes

### Current Setup (Development)
- Users are stored in **browser localStorage**
- Passwords are stored in **plain text** (not secure!)
- This is for **development/testing only**

### For Production
You should use the **backend authentication system**:
- Users stored in **PostgreSQL database**
- Passwords **hashed with bcrypt**
- JWT tokens for sessions
- See **AUTHENTICATION_SETUP.md** for details

---

## Troubleshooting

### Issue: "No account found"
**Solution:** Run Method 1 to create admin user

### Issue: "Incorrect password"
**Solution:** Check the password is exactly `Admin123!` (case-sensitive)

### Issue: Users disappear after refresh
**Solution:** Check browser localStorage isn't being cleared
```javascript
// Verify localStorage is working
localStorage.setItem('test', 'works');
console.log(localStorage.getItem('test')); // Should show "works"
```

### Issue: Can't access console
**Solution:** 
- Chrome/Edge: F12 or Ctrl+Shift+I
- Firefox: F12 or Ctrl+Shift+K
- Safari: Cmd+Option+I (enable Developer menu first)

---

## Quick Test Script

Run this to create admin and test login:

```javascript
// 1. Create admin user
const adminUser = {
  id: 'admin-' + Date.now(),
  name: 'Admin User',
  email: 'admin@aegislegal.ai',
  password: 'Admin123!',
  createdAt: new Date().toISOString(),
  role: 'Admin',
  status: 'Active',
  lastActive: new Date().toISOString()
};

localStorage.setItem('aegis_users', JSON.stringify([adminUser]));

// 2. Verify it was created
const users = JSON.parse(localStorage.getItem('aegis_users'));
console.log('✅ Admin created:', users[0].email);

// 3. Instructions
console.log('\n📝 Login with:');
console.log('Email:', adminUser.email);
console.log('Password:', adminUser.password);
console.log('\n🔄 Refresh the page (F5) and login!');
```

---

## Summary

**Quickest way:**
1. Open browser console (F12)
2. Paste the admin creation code
3. Refresh page (F5)
4. Login with admin@aegislegal.ai / Admin123!

**Done!** ✅

---

**Last Updated:** February 15, 2026
