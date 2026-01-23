# Frontend Features - DailyAcc247

> Chi tiết từng feature component và cách sử dụng.

---

## 🔐 Auth Features

### LoginForm

```tsx
// components/features/auth/LoginForm.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';

const schema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
});

export function LoginForm({ locale }: { locale: string }) {
  const { login } = useAuth();
  const router = useRouter();
  const form = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      await login(data.email, data.password);
      router.push(`/${locale}`);
    } catch (error) {
      // Error handled by hook
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        {...form.register('email')}
        type="email"
        placeholder="Email"
        error={form.formState.errors.email?.message}
      />
      <Input
        {...form.register('password')}
        type="password"
        placeholder="Mật khẩu"
        error={form.formState.errors.password?.message}
      />
      <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
        Đăng nhập
      </Button>
    </form>
  );
}
```

---

## 🎮 Product Features

### ProductFilter

```tsx
// components/features/product/ProductFilter.tsx
'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Select } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';

interface Props {
  categories: Category[];
  locale: string;
}

export function ProductFilter({ categories, locale }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [priceRange, setPriceRange] = useState([0, 10000000]);
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (categoryId) params.set('categoryId', categoryId);
    if (priceRange[0] > 0) params.set('minPrice', String(priceRange[0]));
    if (priceRange[1] < 10000000) params.set('maxPrice', String(priceRange[1]));
    params.set('sortBy', sortBy);
    
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="space-y-4 p-4 bg-card rounded-lg">
      <Select
        value={categoryId}
        onValueChange={setCategoryId}
        options={categories.map(c => ({
          value: c.id,
          label: locale === 'vi' ? c.nameVi : c.nameEn,
        }))}
        placeholder="Chọn danh mục"
      />
      
      <div>
        <label className="text-sm font-medium">Khoảng giá</label>
        <Slider
          value={priceRange}
          onValueChange={setPriceRange}
          min={0}
          max={10000000}
          step={100000}
        />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>{formatCurrency(priceRange[0])}</span>
          <span>{formatCurrency(priceRange[1])}</span>
        </div>
      </div>
      
      <Select
        value={sortBy}
        onValueChange={setSortBy}
        options={[
          { value: 'createdAt', label: 'Mới nhất' },
          { value: 'price', label: 'Giá thấp → cao' },
          { value: '-price', label: 'Giá cao → thấp' },
          { value: 'soldCount', label: 'Bán chạy' },
        ]}
      />
      
      <Button onClick={applyFilters} className="w-full">
        Áp dụng
      </Button>
    </div>
  );
}
```

### ProductDetail

```tsx
// components/features/product/ProductDetail.tsx
'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/utils/format';
import type { Product } from '@/types';

interface Props {
  product: Product;
  locale: string;
}

export function ProductDetail({ product, locale }: Props) {
  const t = useTranslations('product');
  const { addItem } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);

  const name = locale === 'vi' ? product.nameVi : product.nameEn;
  const description = locale === 'vi' ? product.descriptionVi : product.descriptionEn;
  const images = [product.thumbnail, ...product.images].filter(Boolean);

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Gallery */}
      <div className="space-y-4">
        <div className="relative aspect-video rounded-lg overflow-hidden">
          <Image
            src={images[selectedImage] || '/placeholder.png'}
            alt={name}
            fill
            className="object-cover"
          />
        </div>
        <div className="flex gap-2">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelectedImage(i)}
              className={`relative w-20 aspect-video rounded overflow-hidden border-2 ${
                i === selectedImage ? 'border-primary' : 'border-transparent'
              }`}
            >
              <Image src={img} alt="" fill className="object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">{name}</h1>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-primary">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xl text-muted-foreground line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Game Info */}
        {product.gameInfo && (
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(product.gameInfo).map(([key, value]) => (
              <div key={key} className="flex justify-between p-3 bg-muted rounded">
                <span className="text-muted-foreground">{key}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Stock */}
        <div className="flex items-center gap-2">
          {product.stockCount > 0 ? (
            <Badge variant="success">Còn {product.stockCount} sản phẩm</Badge>
          ) : (
            <Badge variant="warning">Tạm hết hàng (có thể đặt trước)</Badge>
          )}
          <span className="text-sm text-muted-foreground">
            Đã bán: {product.soldCount}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <Button onClick={() => addItem(product)} size="lg" className="flex-1">
            {t('addToCart')}
          </Button>
          <Button variant="secondary" size="lg" className="flex-1">
            {t('buyNow')}
          </Button>
        </div>

        {/* Description */}
        <div
          className="prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: description || '' }}
        />
      </div>
    </div>
  );
}
```

---

## 🛒 Cart Features

### CartDrawer

```tsx
// components/features/cart/CartDrawer.tsx
'use client';

import { useCartStore } from '@/stores/cart.store';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';
import { EmptyState } from '@/components/common/EmptyState';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';

interface Props {
  open: boolean;
  onClose: () => void;
  locale: string;
}

export function CartDrawer({ open, onClose, locale }: Props) {
  const { items, totalPrice } = useCartStore();

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle>Giỏ hàng ({items.length})</SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-12 w-12" />}
            title="Giỏ hàng trống"
            description="Hãy thêm sản phẩm vào giỏ hàng"
          />
        ) : (
          <>
            <div className="flex-1 overflow-auto py-4 space-y-4">
              {items.map((item) => (
                <CartItem key={item.product.id} item={item} locale={locale} />
              ))}
            </div>

            <div className="border-t pt-4 space-y-4">
              <CartSummary total={totalPrice()} />
              
              <Link href={`/${locale}/checkout`} onClick={onClose}>
                <Button className="w-full" size="lg">
                  Thanh toán
                </Button>
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
```

---

## 💳 Checkout Features

### TosCheckbox (PayPal)

```tsx
// components/features/checkout/TosCheckbox.tsx
'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { useTranslations } from 'next-intl';

interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function TosCheckbox({ checked, onChange }: Props) {
  const t = useTranslations('checkout');

  return (
    <div className="flex items-start gap-3 p-4 border rounded-lg bg-yellow-50 border-yellow-200">
      <Checkbox
        id="tos"
        checked={checked}
        onCheckedChange={onChange}
        className="mt-1"
      />
      <label htmlFor="tos" className="text-sm cursor-pointer">
        {t('tos')}
        {/* "Tôi đồng ý đây là sản phẩm số và không thể hoàn tiền sau khi nhận." */}
      </label>
    </div>
  );
}
```

### PaymentMethodSelector

```tsx
// components/features/checkout/PaymentMethodSelector.tsx
'use client';

import Image from 'next/image';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface Props {
  value: string;
  onChange: (value: string) => void;
  locale: string;
}

const methods = [
  {
    id: 'PAYOS',
    name: 'PayOS (Nội địa)',
    description: 'QR Code, Chuyển khoản ngân hàng',
    icon: '/icons/payos.svg',
  },
  {
    id: 'PAYPAL',
    name: 'PayPal',
    description: 'Visa, Mastercard, PayPal Balance',
    icon: '/icons/paypal.svg',
  },
  {
    id: 'WALLET',
    name: 'Ví DailyAcc247',
    description: 'Thanh toán bằng số dư trong ví',
    icon: '/icons/wallet.svg',
  },
];

export function PaymentMethodSelector({ value, onChange, locale }: Props) {
  return (
    <RadioGroup value={value} onValueChange={onChange} className="space-y-3">
      {methods.map((method) => (
        <label
          key={method.id}
          className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${
            value === method.id ? 'border-primary bg-primary/5' : 'hover:bg-muted'
          }`}
        >
          <RadioGroupItem value={method.id} />
          <Image src={method.icon} alt="" width={40} height={40} />
          <div>
            <div className="font-medium">{method.name}</div>
            <div className="text-sm text-muted-foreground">{method.description}</div>
          </div>
        </label>
      ))}
    </RadioGroup>
  );
}
```

---

## 💬 Chat Features

### ChatWidget

```tsx
// components/features/chat/ChatWidget.tsx
'use client';

import { useChatStore } from '@/stores/chat.store';
import { ChatWindow } from './ChatWindow';
import { Button } from '@/components/ui/button';
import { MessageCircle, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function ChatWidget({ locale }: { locale: string }) {
  const { isOpen, toggleChat, unreadCount } = useChatStore();

  return (
    <>
      {/* Floating Button */}
      <Button
        onClick={toggleChat}
        className="fixed bottom-4 right-4 z-50 h-14 w-14 rounded-full shadow-lg"
        size="icon"
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <>
            <MessageCircle className="h-6 w-6" />
            {unreadCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center">
                {unreadCount}
              </Badge>
            )}
          </>
        )}
      </Button>

      {/* Chat Window */}
      {isOpen && <ChatWindow locale={locale} />}
    </>
  );
}
```

### ChatWindow

```tsx
// components/features/chat/ChatWindow.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/stores/chat.store';
import { useSocket } from '@/hooks/useSocket';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { ScrollArea } from '@/components/ui/scroll-area';

export function ChatWindow({ locale }: { locale: string }) {
  const { activeConversationId, messages, addMessage } = useChatStore();
  const socket = useSocket();
  const scrollRef = useRef<HTMLDivElement>(null);

  const conversationMessages = activeConversationId
    ? messages[activeConversationId] || []
    : [];

  useEffect(() => {
    if (!socket) return;

    socket.on('chat:message', (data) => {
      addMessage(data.conversationId, data.message);
    });

    return () => {
      socket.off('chat:message');
    };
  }, [socket, addMessage]);

  // Auto scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages]);

  return (
    <div className="fixed bottom-20 right-4 z-50 w-96 h-[500px] bg-card border rounded-lg shadow-xl flex flex-col">
      <div className="p-4 border-b font-semibold">
        Hỗ trợ khách hàng
      </div>

      <ScrollArea className="flex-1 p-4">
        {conversationMessages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} locale={locale} />
        ))}
        <div ref={scrollRef} />
      </ScrollArea>

      <ChatInput conversationId={activeConversationId} />
    </div>
  );
}
```

---

## 💰 Wallet Features

### WalletBalance

```tsx
// components/features/wallet/WalletBalance.tsx
'use client';

import { useWallet } from '@/hooks/useWallet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils/format';
import { Skeleton } from '@/components/ui/skeleton';
import { Wallet, ArrowDownToLine } from 'lucide-react';

interface Props {
  onWithdraw: () => void;
}

export function WalletBalance({ onWithdraw }: Props) {
  const { data, isLoading } = useWallet();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-8 w-32 mb-2" />
          <Skeleton className="h-12 w-48" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Ví của bạn
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="text-sm text-muted-foreground">Số dư</div>
            <div className="text-3xl font-bold text-primary">
              {formatCurrency(data?.balance || 0)}
            </div>
          </div>
          
          <div className="p-3 bg-muted rounded-lg">
            <div className="text-sm text-muted-foreground">Có thể rút (50%)</div>
            <div className="text-lg font-semibold">
              {formatCurrency(data?.withdrawableAmount || 0)}
            </div>
          </div>
          
          <Button onClick={onWithdraw} variant="outline" className="w-full">
            <ArrowDownToLine className="h-4 w-4 mr-2" />
            Rút tiền
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
```

### WithdrawForm

```tsx
// components/features/wallet/WithdrawForm.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useWithdraw, useWallet } from '@/hooks/useWallet';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { formatCurrency } from '@/lib/utils/format';

const schema = z.object({
  amount: z.number().positive('Số tiền phải lớn hơn 0'),
  bankName: z.string().min(1, 'Chọn ngân hàng'),
  bankAccount: z.string().min(5, 'Số tài khoản không hợp lệ'),
  bankHolder: z.string().min(2, 'Nhập tên chủ tài khoản'),
});

const banks = [
  'Vietcombank', 'Techcombank', 'BIDV', 'VietinBank',
  'MB Bank', 'ACB', 'Sacombank', 'VPBank',
];

export function WithdrawForm({ onSuccess }: { onSuccess: () => void }) {
  const { data: wallet } = useWallet();
  const { mutate, isPending } = useWithdraw();
  
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: wallet?.withdrawableAmount || 0,
    },
  });

  const onSubmit = (data: z.infer<typeof schema>) => {
    if (data.amount > (wallet?.withdrawableAmount || 0)) {
      form.setError('amount', { message: 'Vượt quá số tiền có thể rút' });
      return;
    }
    
    mutate(data, { onSuccess });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="text-sm font-medium">Số tiền rút</label>
        <Input
          type="number"
          {...form.register('amount', { valueAsNumber: true })}
          error={form.formState.errors.amount?.message}
        />
        <p className="text-sm text-muted-foreground mt-1">
          Tối đa: {formatCurrency(wallet?.withdrawableAmount || 0)}
        </p>
      </div>

      <Select
        {...form.register('bankName')}
        options={banks.map(b => ({ value: b, label: b }))}
        placeholder="Chọn ngân hàng"
        error={form.formState.errors.bankName?.message}
      />

      <Input
        {...form.register('bankAccount')}
        placeholder="Số tài khoản"
        error={form.formState.errors.bankAccount?.message}
      />

      <Input
        {...form.register('bankHolder')}
        placeholder="Tên chủ tài khoản (viết hoa, không dấu)"
        error={form.formState.errors.bankHolder?.message}
      />

      <Button type="submit" className="w-full" loading={isPending}>
        Gửi yêu cầu rút tiền
      </Button>
    </form>
  );
}
```

---

## 📦 Order Features

### OrderStatusBadge

```tsx
// components/features/order/OrderStatusBadge.tsx
import { Badge } from '@/components/ui/badge';
import type { OrderStatus } from '@/types';

const statusConfig: Record<OrderStatus, { label: string; variant: string }> = {
  PENDING: { label: 'Chờ thanh toán', variant: 'secondary' },
  PAID: { label: 'Đã thanh toán', variant: 'warning' },
  PROCESSING: { label: 'Đang xử lý', variant: 'info' },
  COMPLETED: { label: 'Hoàn thành', variant: 'success' },
  CANCELLED: { label: 'Đã hủy', variant: 'destructive' },
  REFUNDED: { label: 'Đã hoàn tiền', variant: 'outline' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = statusConfig[status];
  return <Badge variant={config.variant as any}>{config.label}</Badge>;
}
```

---

*Last updated: 2026-01-23*
