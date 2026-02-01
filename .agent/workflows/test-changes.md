---
description: How to test changes after making code edits
---

# Test Changes Workflow

## 1. Check Backend Status
```bash
# Backend should be running on port 3001
curl http://localhost:3001/api/v1/health
```

## 2. Check Frontend Status
```bash
# Frontend should be running on port 3000
# Open http://localhost:3000 in browser
```

## 3. Test API Endpoint
```powershell
# Example: Test topup services endpoint
Invoke-RestMethod -Uri "http://localhost:3001/api/v1/topup/services" -Method GET
```

## 4. Test in Browser
1. Navigate to the page you modified
2. Open DevTools (F12) → Network tab
3. Check for any failed API requests
4. Check Console for errors

## 5. Test Admin Features
1. Login as admin: admin@dailyacc247.com / Admin@123
2. Navigate to admin panel: /vi/admin
3. Test CRUD operations

## 6. Verify Changes
- [ ] No console errors
- [ ] API returns expected data
- [ ] UI displays correctly
- [ ] Mobile responsive (if applicable)
