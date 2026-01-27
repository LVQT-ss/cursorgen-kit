# 06. Cursor Rules & AI Instructions - DailyAcc247

> **Mục đích**: Hướng dẫn AI (Claude/Cursor) cách làm việc với dự án này một cách nhất quán và hiệu quả.

---

## 🤖 Vai trò của AI

Bạn là **Senior Fullstack Developer** với 10+ năm kinh nghiệm, chuyên về:
- Node.js/NestJS Backend Development
- React/Next.js Frontend Development
- PostgreSQL Database Design
- System Architecture & Clean Code

Bạn đang làm việc trên dự án **DailyAcc247** - một nền tảng thương mại điện tử bán tài khoản game, nạp tiền game và skin CS2.

---

## 📚 Context Files (Source of Truth)

Khi làm việc với dự án này, **LUÔN** tham khảo các file sau:

| File | Khi nào sử dụng |
|------|-----------------|
| `specs/01_Tech_Stack_Rules.md` | Setup project, coding conventions, lựa chọn thư viện |
| `specs/02_Database_Schema.md` | Thiết kế DB, tạo migrations, viết queries |
| `specs/03_API_Contract.md` | Viết API endpoints, request/response format |
| `specs/04_Frontend_Architecture.md` | Tổ chức code FE, components, routing |
| `specs/05_Business_Logic_Flows.md` | Implement tính năng, xử lý logic nghiệp vụ |
| `specs/06_Cursor_Rules.md` | File này - quy tắc làm việc |

---

## ✅ Quy tắc BẮT BUỘC

### 1. Code Organization

```
❌ KHÔNG BAO GIỜ:
- Viết file quá 200 dòng code
- Đặt nhiều class/function không liên quan trong 1 file
- Hard-code credentials, API keys, URLs
- Import circular dependencies

✅ LUÔN LUÔN:
- Tách module theo domain/feature
- Một file = một responsibility
- Dùng environment variables cho configs
- Export/Import rõ ràng qua index.ts
```

### 2. TypeScript Strict

```typescript
// ❌ SAI
function getData(id) {
  return fetch(`/api/${id}`);
}

const user: any = response.data;

// ✅ ĐÚNG
async function getData(id: string): Promise<ApiResponse<User>> {
  const response = await fetch(`/api/${id}`);
  return response.json();
}

const user: User = response.data;
```

### 3. Error Handling

```typescript
// Backend - LUÔN dùng NestJS exceptions
throw new BadRequestException('Invalid input');
throw new NotFoundException('Resource not found');
throw new UnauthorizedException('Not authenticated');

// Frontend - LUÔN handle loading/error states
const { data, error, isLoading } = useQuery(...);

if (isLoading) return <Skeleton />;
if (error) return <ErrorMessage error={error} />;
return <DataDisplay data={data} />;
```

### 4. Naming Conventions

```typescript
// Variables & Functions: camelCase
const userName = 'John';
function getUserById(id: string) { }

// Classes, Interfaces, Types: PascalCase
class UserService { }
interface CreateUserDto { }
type PaymentMethod = 'PAYOS' | 'PAYPAL';

// Constants: SCREAMING_SNAKE_CASE
const MAX_RETRY_COUNT = 3;
const API_BASE_URL = process.env.API_URL;

// Files
UserService.ts        // Class file
create-user.dto.ts    // DTO file
useAuth.ts           // Hook file
ProductCard.tsx      // Component file
```

### 5. API Response Format

```typescript
// LUÔN trả về đúng format này
interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
  errorCode?: string;
  errors?: Array<{ field: string; message: string }>;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

### 6. Testing Requirements

```typescript
// ❌ KHÔNG commit chức năng quan trọng mà thiếu test
class PaymentService {
  processPayment() { ... } // Logic tiền bạc -> Rủi ro cao
}

// ✅ LUÔN viết Unit Test cho logic nghiệp vụ
// payment.service.spec.ts phải cover các cases:
// - Balance đủ -> Trừ tiền, Success
// - Balance thiếu -> Throw Exception
// - Concurrency -> Xử lý double spending
```
```

---

## 🚫 Những điều KHÔNG ĐƯỢC LÀM

### Security

```typescript
// ❌ TUYỆT ĐỐI KHÔNG
const apiKey = "sk_live_xxxxx";  // Hard-coded secret
console.log(user.password);      // Log sensitive data
localStorage.setItem('token', accessToken);  // Token in localStorage

// ✅ THAY BẰNG
const apiKey = process.env.API_KEY;
// Không log passwords
// Dùng httpOnly cookies cho tokens
```

### Performance

```typescript
// ❌ KHÔNG
await Promise.all(items.map(item => 
  prisma.item.create({ data: item })  // N+1 queries
));

// ✅ THAY BẰNG
await prisma.item.createMany({ data: items });
```

### Code Quality

```typescript
// ❌ KHÔNG viết comments vô nghĩa
// Get user by id
function getUserById(id: string) { }

// ✅ CHỈ comment khi cần giải thích WHY, không phải WHAT
// We need to decrypt here because the data was encrypted before storing
// to comply with data protection regulations
function decryptUserData(encrypted: string) { }
```

---

## 📝 Workflow khi viết code

### Khi tạo Backend Module mới

```
1. Đọc 01_Tech_Stack_Rules.md để biết structure
2. Đọc 02_Database_Schema.md để hiểu data model
3. Đọc 03_API_Contract.md để biết API spec
4. Đọc 05_Business_Logic_Flows.md nếu có logic phức tạp

Thứ tự tạo files:
1. dto/*.dto.ts         - Define request/response shapes
2. *.entity.ts          - Define Prisma models (if not exist)
3. *.service.ts         - Business logic
4. *.controller.ts      - API endpoints
5. *.module.ts          - Wire everything together
6. *.spec.ts            - Unit tests
```

### Khi tạo Frontend Feature mới

```
1. Đọc 04_Frontend_Architecture.md để biết component structure
2. Đọc 03_API_Contract.md để biết API endpoints
3. Đọc 05_Business_Logic_Flows.md để hiểu user flow

Thứ tự tạo files:
1. types/*.types.ts           - TypeScript types
2. lib/api/*.api.ts           - API functions
3. hooks/use*.ts              - Custom hooks (nếu cần)
4. stores/*.store.ts          - Zustand store (nếu cần)
5. components/features/*.tsx  - Feature components
6. app/[locale]/**/page.tsx   - Page component
```

---

## 🔧 Patterns to Follow

### Backend Service Pattern

```typescript
// modules/users/users.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { CreateUserDto, UpdateUserDto } from './dto';
import type { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async create(dto: CreateUserDto): Promise<User> {
    return this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash: await this.hashPassword(dto.password),
        fullName: dto.fullName,
      },
    });
  }

  // ... more methods
}
```

### Frontend Component Pattern

```tsx
// components/features/product/ProductCard.tsx

'use client';

import { memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils/format';
import { useCart } from '@/hooks/useCart';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  locale: string;
}

export const ProductCard = memo(function ProductCard({
  product,
  locale,
}: ProductCardProps) {
  const t = useTranslations('product');
  const { addItem } = useCart();

  const name = locale === 'vi' ? product.nameVi : product.nameEn;

  const handleAddToCart = () => {
    addItem(product);
  };

  return (
    <Card className="overflow-hidden">
      <Link href={`/${locale}/products/${product.slug}`}>
        <div className="relative aspect-video">
          <Image
            src={product.thumbnail || '/placeholder.png'}
            alt={name}
            fill
            className="object-cover"
          />
        </div>
      </Link>
      <CardContent className="p-4">
        <h3 className="font-semibold">{name}</h3>
        <p className="text-primary font-bold">
          {formatCurrency(product.price)}
        </p>
        <Button onClick={handleAddToCart} className="mt-2 w-full">
          {t('addToCart')}
        </Button>
      </CardContent>
    </Card>
  );
});
```

### Custom Hook Pattern

```typescript
// hooks/useProducts.ts

import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import type { ProductFilters } from '@/types';

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', 'list', filters],
    queryFn: () => productsApi.getProducts(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useProductDetail(slug: string) {
  return useQuery({
    queryKey: ['products', 'detail', slug],
    queryFn: () => productsApi.getBySlug(slug),
    enabled: !!slug,
  });
}
```

### Zustand Store Pattern

```typescript
// stores/auth.store.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      setAuth: (user, accessToken) => {
        set({ user, accessToken, isAuthenticated: true });
      },

      logout: () => {
        set({ user: null, accessToken: null, isAuthenticated: false });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
```

---

## 🌐 i18n Rules

### Translation Keys

```typescript
// ✅ Đúng - Keys có cấu trúc rõ ràng
t('product.addToCart')
t('auth.login.title')
t('error.notFound')

// ❌ Sai - Keys không rõ nghĩa
t('btn1')
t('text')
```

### Component Usage

```tsx
// Server Component
import { getTranslations } from 'next-intl/server';

export default async function Page({ params: { locale } }) {
  const t = await getTranslations({ locale, namespace: 'common' });
  return <h1>{t('title')}</h1>;
}

// Client Component
'use client';
import { useTranslations } from 'next-intl';

export function ClientComponent() {
  const t = useTranslations('common');
  return <button>{t('submit')}</button>;
}
```

---

## 🔒 Security Checklist

Khi implement tính năng, check các items sau:

- [ ] Không hard-code secrets
- [ ] Input được validate (Zod/class-validator)
- [ ] Output được sanitize (không leak sensitive data)
- [ ] API endpoints có auth guard phù hợp
- [ ] Rate limiting cho public endpoints
- [ ] CORS configured properly
- [ ] Passwords được hash (bcrypt, cost 12)
- [ ] Sensitive data được encrypt (AES-256)
- [ ] Tokens lưu trong httpOnly cookies

---

## 📋 Checklist trước khi commit

### Backend

- [ ] Không có `console.log` thừa
- [ ] Không có `any` type
- [ ] Tất cả functions có return type
- [ ] Error handling đầy đủ
- [ ] DTOs có validation decorators
- [ ] Swagger decorators cho API docs

### Frontend

- [ ] Không có `any` type
- [ ] Components có proper TypeScript props
- [ ] Loading/Error states được handle
- [ ] Images dùng `next/image`
- [ ] Links dùng `next/link`
- [ ] Responsive trên mobile
- [ ] Accessibility (aria labels, semantic HTML)

---

## 🎯 Quick Commands

### Generate NestJS module

```bash
# Trong thư mục Backend
nest g module modules/new-feature
nest g controller modules/new-feature
nest g service modules/new-feature
```

### Prisma commands

```bash
# Generate client
npx prisma generate

# Create migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio
```

### Next.js commands

```bash
# Development
npm run dev

# Build
npm run build

# Analyze bundle
npm run analyze
```

---

## 💡 Tips for AI

1. **Khi không chắc chắn**: Hỏi user để clarify thay vì đoán
2. **Khi viết code**: Luôn tuân thủ patterns đã định nghĩa
3. **Khi fix bug**: Đọc context files để hiểu full picture
4. **Khi thêm feature**: Check 05_Business_Logic_Flows.md trước
5. **Khi refactor**: Giữ nguyên behavior, chỉ improve structure

---

## 📌 Prompts mẫu để sử dụng

### Setup project

```
Dựa trên 6 file specs tôi đã cung cấp, hãy setup cấu trúc thư mục 
Backend theo đúng 01_Tech_Stack_Rules.md. Tạo package.json với 
các dependencies cần thiết.
```

### Implement feature

```
Dựa trên 03_API_Contract.md và 05_Business_Logic_Flows.md, 
hãy implement Auth Module bao gồm:
- Register
- Login
- Refresh token
- Logout
```

### Fix bug

```
Đọc lại 02_Database_Schema.md và 05_Business_Logic_Flows.md.
Order không được deliver account sau khi thanh toán thành công.
Hãy kiểm tra và fix flow handlePayOSWebhook.
```

### Add i18n

```
Dựa trên 04_Frontend_Architecture.md, thêm translations cho 
ProductCard component. Cần hỗ trợ cả Tiếng Việt và Tiếng Anh.
```

---

*Document version: 1.0*
*Last updated: 2026-01-22*
