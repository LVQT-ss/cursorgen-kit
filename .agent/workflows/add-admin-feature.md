---
description: How to add new admin panel features
---

# Add Admin Feature Workflow

## 1. Plan the Feature
- Read `specs/03_API_Contract.md` for API patterns
- Read `specs/04_Frontend_Architecture.md` for component patterns
- Identify which modules need changes

## 2. Backend Changes (if needed)

### Add DTO
```typescript
// Backend/src/modules/[feature]/dto/create-[feature].dto.ts
export class CreateFeatureDto {
  @IsString()
  name: string;
}
```

### Add Service Method
```typescript
// Backend/src/modules/[feature]/[feature].service.ts
async createFeature(dto: CreateFeatureDto) {
  return this.prisma.feature.create({ data: dto });
}
```

### Add Controller Endpoint
```typescript
// Backend/src/modules/[feature]/[feature].controller.ts
@Post()
@Roles(UserRole.ADMIN)
async create(@Body() dto: CreateFeatureDto) {
  return this.featureService.createFeature(dto);
}
```

## 3. Frontend Changes

### Add API Function
```typescript
// Frontend/src/lib/api/admin/[feature].api.ts
export const adminFeatureApi = {
  getAll: () => apiClient.get('/feature/all'),
  create: (data) => apiClient.post('/feature', data),
};
```

### Add Admin Page
```
Location: Frontend/src/app/[locale]/(admin)/admin/[feature]/page.tsx
```

### Add to Admin Sidebar
```typescript
// Update AdminSidebar.tsx with new link
{ href: '/admin/feature', label: 'Feature', icon: FeatureIcon }
```

## 4. Test
1. Login as admin
2. Navigate to new page
3. Test CRUD operations
4. Check console for errors

## 5. Update Documentation
- Add endpoint to `specs/03_API_Contract.md`
- Update `remaining_work_report.md` if applicable
