---
description: How to debug and fix API endpoint issues
---

# Fix API Endpoint Workflow

## 1. Identify the Problem

### Check Browser Console
```
Open DevTools (F12) → Network tab → Find failed request
Note: Status code, URL, response body
```

### Common Status Codes
- 401: Not authenticated → Check token/login
- 403: Not authorized → Check user role
- 404: Not found → Check route path
- 500: Server error → Check backend logs

## 2. Debug Backend

### Check Route Registration
```bash
# Look at startup logs for route mapping
[NestJS] Mapped {/api/v1/topup/services, GET} route
```

### Check Controller Order
```typescript
// Static routes MUST come before dynamic routes
@Get('services/all')   // ✅ First
@Get('services')       // ✅ Second
@Get(':id')            // ✅ Last (catches everything)
```

### Test Endpoint Directly
```powershell
# Without auth
Invoke-RestMethod -Uri "http://localhost:3001/api/v1/endpoint" -Method GET

# With auth (get token from browser)
$headers = @{ Authorization = "Bearer YOUR_TOKEN" }
Invoke-RestMethod -Uri "http://localhost:3001/api/v1/endpoint" -Headers $headers
```

## 3. Debug Frontend

### Check API Client
```typescript
// Frontend/src/lib/api/client.ts
// Verify baseURL is correct
const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
```

### Check Auth Token
```typescript
// Token should be sent in Authorization header
// Check apiClient interceptor
```

### Check Response Handling
```typescript
// API returns { success, data, message }
// Frontend might need: res.data or res.data.data
const result = await api.getAll();
const items = result.data || result; // Handle both cases
```

## 4. Fix & Test
1. Make the fix
2. Wait for hot reload
3. Refresh browser
4. Test the endpoint again

## 5. Common Fixes

### 404 Not Found
- Check route path matches frontend call
- Check route order in controller
- Restart backend if routes changed

### 401 Unauthorized
- Check @Public() decorator for public routes
- Check token is being sent
- Check token is not expired

### Empty Response
- Check response wrapper: `res.data` vs `res.data.data`
- Check if backend returns array or wrapped object
