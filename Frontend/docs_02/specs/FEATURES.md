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

---
+
+## 🛡️ Admin Features
+
+### TopupRequestTable
+
+```tsx
+// components/features/admin/topup/TopupRequestTable.tsx
+'use client';
+
+import { useQuery } from '@tanstack/react-query';
+import { adminTopupApi } from '@/lib/api/admin/topup.api';
+import { DataTable } from '@/components/ui/data-table';
+import { Badge } from '@/components/ui/badge';
+import { Button } from '@/components/ui/button';
+import { TopupActionModal } from './TopupActionModal';
+import { useState } from 'react';
+
+export function TopupRequestTable() {
+  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
+  
+  const { data, isLoading, refetch } = useQuery({
+    queryKey: ['admin', 'topup', 'pending'],
+    queryFn: () => adminTopupApi.getPendingRequests(),
+  });
+
+  const columns = [
+    { accessorKey: 'requestNumber', header: 'Mã YC' },
+    { accessorKey: 'service.nameVi', header: 'Game' },
+    { 
+      accessorKey: 'topupAmount', 
+      header: 'Gói nạp',
+      cell: ({ row }) => <span className="font-bold">{row.original.topupAmount}</span>
+    },
+    {
+      accessorKey: 'status',
+      header: 'Trạng thái',
+      cell: ({ row }) => <Badge variant={row.original.status === 'PAID' ? 'warning' : 'default'}>{row.original.status}</Badge>
+    },
+    {
+      id: 'actions',
+      cell: ({ row }) => (
+        <Button size="sm" onClick={() => setSelectedRequest(row.original.id)}>
+          Xử lý
+        </Button>
+      )
+    }
+  ];
+
+  return (
+    <>
+      <DataTable columns={columns} data={data?.data || []} loading={isLoading} />
+      
+      {selectedRequest && (
+        <TopupActionModal 
+          requestId={selectedRequest} 
+          onClose={() => {
+            setSelectedRequest(null);
+            refetch();
+          }} 
+        />
+      )}
+    </>
+  );
+}
+```
+
+### TopupActionModal
+
+```tsx
+// components/features/admin/topup/TopupActionModal.tsx
+'use client';
+
+import { useQuery, useMutation } from '@tanstack/react-query';
+import { adminTopupApi } from '@/lib/api/admin/topup.api';
+import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
+import { Button } from '@/components/ui/button';
+import { toast } from 'sonner';
+
+export function TopupActionModal({ requestId, onClose }: Props) {
+  // 1. Fetch credentials securely
+  const { data, isLoading } = useQuery({
+    queryKey: ['admin', 'topup', requestId, 'credentials'],
+    queryFn: () => adminTopupApi.getCredentials(requestId),
+  });
+
+  // 2. Complete mutation
+  const completeMutation = useMutation({
+    mutationFn: () => adminTopupApi.completeRequest(requestId),
+    onSuccess: () => {
+      toast.success('Đơn hàng đã hoàn thành');
+      onClose();
+    }
+  });
+
+  const copyToClipboard = (text: string) => {
+    navigator.clipboard.writeText(text);
+    toast.success('Đã copy');
+  };
+
+  if (isLoading) return <div>Loading decrypted data...</div>;
+
+  return (
+    <Dialog open onOpenChange={onClose}>
+      <DialogContent>
+        <DialogHeader>
+          <DialogTitle>Xử lý đơn nạp</DialogTitle>
+        </DialogHeader>
+        
+        <div className="space-y-4 py-4">
+          <div className="flex justify-between items-center p-3 bg-muted rounded">
+            <div>
+              <p className="text-sm text-muted-foreground">Tài khoản</p>
+              <p className="font-mono font-bold text-lg">{data?.data.username}</p>
+            </div>
+            <Button variant="ghost" size="icon" onClick={() => copyToClipboard(data?.data.username)}>
+              <Copy className="h-4 w-4" />
+            </Button>
+          </div>
+          
+          <div className="flex justify-between items-center p-3 bg-muted rounded">
+            <div>
+              <p className="text-sm text-muted-foreground">Mật khẩu</p>
+              <p className="font-mono font-bold text-lg">{data?.data.password}</p>
+            </div>
+            <Button variant="ghost" size="icon" onClick={() => copyToClipboard(data?.data.password)}>
+              <Copy className="h-4 w-4" />
+            </Button>
+          </div>
+
+          <div className="pt-4 flex gap-3">
+             <Button 
+               className="w-full bg-green-600 hover:bg-green-700" 
+               onClick={() => completeMutation.mutate()}
+               loading={completeMutation.isPending}
+             >
+               <CheckCircle className="mr-2 h-4 w-4" />
+               Xác nhận đã nạp xong
+             </Button>
+          </div>
+        </div>
+      </DialogContent>
+    </Dialog>
+  );
+}
+```
+
+---
+
+## 🏆 Leaderboard Features

### LeaderboardTabs

```tsx
// components/features/leaderboard/LeaderboardTabs.tsx
'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslations } from 'next-intl';
import { useWalletLeaderboard } from '@/hooks/useLeaderboard';
import { useSpendingLeaderboard } from '@/hooks/useLeaderboard';
import { usePurchaseLeaderboard } from '@/hooks/useLeaderboard';
import { LeaderboardList } from './LeaderboardList';

interface Props {
  locale: string;
}

export function LeaderboardTabs({ locale }: Props) {
  const t = useTranslations('leaderboard');
  const [limit, setLimit] = useState(20);

  const walletQuery = useWalletLeaderboard(limit);
  const spendingQuery = useSpendingLeaderboard(limit);
  const purchaseQuery = usePurchaseLeaderboard(limit);

  return (
    <Tabs defaultValue="wallet" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="wallet">{t('wallet')}</TabsTrigger>
        <TabsTrigger value="spending">{t('spending')}</TabsTrigger>
        <TabsTrigger value="purchase">{t('purchase')}</TabsTrigger>
      </TabsList>

      <TabsContent value="wallet" className="mt-6">
        <LeaderboardList
          title={t('topWallet')}
          data={walletQuery.data?.data}
          loading={walletQuery.isLoading}
          error={walletQuery.error}
          type="wallet"
          locale={locale}
        />
      </TabsContent>

      <TabsContent value="spending" className="mt-6">
        <LeaderboardList
          title={t('topSpending')}
          data={spendingQuery.data?.data}
          loading={spendingQuery.isLoading}
          error={spendingQuery.error}
          type="spending"
          locale={locale}
        />
      </TabsContent>

      <TabsContent value="purchase" className="mt-6">
        <LeaderboardList
          title={t('topPurchase')}
          data={purchaseQuery.data?.data}
          loading={purchaseQuery.isLoading}
          error={purchaseQuery.error}
          type="purchase"
          locale={locale}
        />
      </TabsContent>
    </Tabs>
  );
}
```

### LeaderboardList

```tsx
// components/features/leaderboard/LeaderboardList.tsx
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Medal, Award } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/format';

interface LeaderboardEntry {
  rank: number;
  user: {
    id: string;
    fullName: string;
  };
  walletBalance?: number;
  totalSpent?: number;
  totalOrders?: number;
}

interface Props {
  title: string;
  data?: LeaderboardEntry[];
  loading: boolean;
  error: any;
  type: 'wallet' | 'spending' | 'purchase';
  locale: string;
}

export function LeaderboardList({ title, data, loading, error, type, locale }: Props) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-4 w-[100px]" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-destructive">Có lỗi xảy ra khi tải bảng xếp hạng</p>
        </CardContent>
      </Card>
    );
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const getValueDisplay = (entry: LeaderboardEntry) => {
    switch (type) {
      case 'wallet':
        return formatCurrency(entry.walletBalance || 0);
      case 'spending':
        return `${formatCurrency(entry.totalSpent || 0)} (${entry.totalOrders} đơn)`;
      case 'purchase':
        return `${entry.totalOrders} đơn hàng`;
      default:
        return '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data?.map((entry) => (
            <div
              key={entry.rank}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8">
                  {getRankIcon(entry.rank)}
                </div>

                <Avatar className="h-8 w-8">
                  <AvatarImage src="" />
                  <AvatarFallback>
                    {entry.user.fullName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <p className="font-medium text-sm">{entry.user.fullName}</p>
                  <p className="text-xs text-muted-foreground">
                    {getValueDisplay(entry)}
                  </p>
                </div>
              </div>

              {entry.rank <= 3 && (
                <Badge variant={entry.rank === 1 ? "default" : "secondary"}>
                  TOP {entry.rank}
                </Badge>
              )}
            </div>
          ))}

          {!data?.length && (
            <p className="text-center text-muted-foreground py-8">
              Chưa có dữ liệu xếp hạng
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
```

### UserRankCard

```tsx
// components/features/leaderboard/UserRankCard.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useMyLeaderboardRank } from '@/hooks/useLeaderboard';
import { formatCurrency } from '@/lib/utils/format';
import { Trophy, TrendingUp, ShoppingBag } from 'lucide-react';

interface Props {
  locale: string;
}

export function UserRankCard({ locale }: Props) {
  const { data, loading, error } = useMyLeaderboardRank();

  if (loading) {
    return <Card className="animate-pulse"><CardContent className="h-32" /></Card>;
  }

  if (error || !data?.data) {
    return null; // Don't show if user not logged in or error
  }

  const rank = data.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Xếp hạng của bạn
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Trophy className="h-4 w-4 text-yellow-500 mr-1" />
              <span className="text-2xl font-bold">
                {rank.walletRank || 'N/A'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Ví tiền</p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-2xl font-bold">
                {rank.spendingRank || 'N/A'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Chi tiêu</p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <ShoppingBag className="h-4 w-4 text-blue-500 mr-1" />
              <span className="text-2xl font-bold">
                {rank.purchaseRank || 'N/A'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Đơn hàng</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Thống kê cá nhân</p>
            <div className="flex justify-center gap-4 mt-2 text-sm">
              <span>Ví: {formatCurrency(rank.stats.walletBalance)}</span>
              <span>Đã chi: {formatCurrency(rank.stats.totalSpent)}</span>
              <span>{rank.stats.totalOrders} đơn</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

---

## 💸 Refund Reports Features

### CreateRefundReportForm

```tsx
// components/features/refund-reports/CreateRefundReportForm.tsx
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, X, AlertTriangle } from 'lucide-react';

import { refundReportsApi } from '@/lib/api/refund-reports.api';
import { formatCurrency } from '@/lib/utils/format';
import type { Order } from '@/types';

const schema = z.object({
  orderId: z.string().min(1, 'Vui lòng chọn đơn hàng'),
  paymentId: z.string().min(1, 'Vui lòng chọn thanh toán'),
  reason: z.enum(['ACCOUNT_INVALID', 'ACCOUNT_BANNED', 'WRONG_PRODUCT', 'DUPLICATE_DELIVERY', 'OTHER']),
  description: z.string().optional(),
  evidenceUrls: z.array(z.string().url()).min(1, 'Cần ít nhất 1 hình ảnh minh họa'),
});

type FormData = z.infer<typeof schema>;

interface Props {
  orders: Order[];
  onSuccess: () => void;
  locale: string;
}

export function CreateRefundReportForm({ orders, onSuccess, locale }: Props) {
  const t = useTranslations('refund');
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [evidenceUrls, setEvidenceUrls] = useState<string[]>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      evidenceUrls: [],
    },
  });

  // Filter completed orders only
  const completedOrders = orders.filter(order => order.status === 'COMPLETED');

  const handleFileUpload = async (files: FileList) => {
    setUploading(true);
    try {
      // Upload files to CDN (implement upload logic)
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        // const url = await uploadToCDN(file);
        // urls.push(url);
        // For now, use placeholder
        urls.push(`https://cdn.example.com/${file.name}`);
      }
      setEvidenceUrls(prev => [...prev, ...urls]);
      form.setValue('evidenceUrls', [...evidenceUrls, ...urls]);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const removeEvidence = (index: number) => {
    const newUrls = evidenceUrls.filter((_, i) => i !== index);
    setEvidenceUrls(newUrls);
    form.setValue('evidenceUrls', newUrls);
  };

  const onSubmit = async (data: FormData) => {
    try {
      await refundReportsApi.createReport(data);
      onSuccess();
      router.push(`/${locale}/profile`);
    } catch (error) {
      console.error('Failed to create report:', error);
    }
  };

  const selectedOrder = completedOrders.find(
    order => order.id === form.watch('orderId')
  );

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          {t('createReport')}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <Alert className="mb-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {t('reportNotice')}
          </AlertDescription>
        </Alert>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Order Selection */}
          <div>
            <label className="text-sm font-medium">{t('selectOrder')}</label>
            <Select
              value={form.watch('orderId')}
              onValueChange={(value) => {
                form.setValue('orderId', value);
                const order = completedOrders.find(o => o.id === value);
                if (order?.payments?.[0]) {
                  form.setValue('paymentId', order.payments[0].id);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('selectOrderPlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                {completedOrders.map((order) => (
                  <SelectItem key={order.id} value={order.id}>
                    #{order.orderNumber} - {formatCurrency(order.total)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.orderId && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.orderId.message}
              </p>
            )}
          </div>

          {/* Order Details */}
          {selectedOrder && (
            <Card className="bg-muted/50">
              <CardContent className="pt-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">{t('orderNumber')}:</span>
                    <span className="ml-2">#{selectedOrder.orderNumber}</span>
                  </div>
                  <div>
                    <span className="font-medium">{t('totalAmount')}:</span>
                    <span className="ml-2">{formatCurrency(selectedOrder.total)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reason Selection */}
          <div>
            <label className="text-sm font-medium">{t('reason')}</label>
            <Select
              value={form.watch('reason')}
              onValueChange={(value: any) => form.setValue('reason', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('selectReason')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACCOUNT_INVALID">{t('reasons.accountInvalid')}</SelectItem>
                <SelectItem value="ACCOUNT_BANNED">{t('reasons.accountBanned')}</SelectItem>
                <SelectItem value="WRONG_PRODUCT">{t('reasons.wrongProduct')}</SelectItem>
                <SelectItem value="DUPLICATE_DELIVERY">{t('reasons.duplicateDelivery')}</SelectItem>
                <SelectItem value="OTHER">{t('reasons.other')}</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.reason && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.reason.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium">{t('description')}</label>
            <Textarea
              {...form.register('description')}
              placeholder={t('descriptionPlaceholder')}
              rows={4}
            />
          </div>

          {/* Evidence Upload */}
          <div>
            <label className="text-sm font-medium">{t('evidence')}</label>
            <div className="mt-2">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                className="hidden"
                id="evidence-upload"
              />
              <label htmlFor="evidence-upload">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  className="cursor-pointer"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {uploading ? t('uploading') : t('uploadEvidence')}
                </Button>
              </label>
            </div>

            {/* Evidence Preview */}
            {evidenceUrls.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-4">
                {evidenceUrls.map((url, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={url}
                      alt={`Evidence ${index + 1}`}
                      className="w-full h-20 object-cover rounded border"
                    />
                    <button
                      type="button"
                      onClick={() => removeEvidence(index)}
                      className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {form.formState.errors.evidenceUrls && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.evidenceUrls.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            loading={form.formState.isSubmitting}
            disabled={evidenceUrls.length === 0}
          >
            {t('submitReport')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

### RefundReportsList

```tsx
// components/features/refund-reports/RefundReportsList.tsx
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

import { useRefundReports } from '@/hooks/useRefundReports';

interface Props {
  locale: string;
}

export function RefundReportsList({ locale }: Props) {
  const t = useTranslations('refund');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const { data, loading, error } = useRefundReports({ status: statusFilter });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'APPROVED':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'REJECTED':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      PENDING: 'secondary',
      APPROVED: 'default',
      REJECTED: 'destructive',
      COMPLETED: 'default',
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants]}>
        {getStatusIcon(status)}
        <span className="ml-1">{t(`status.${status.toLowerCase()}`)}</span>
      </Badge>
    );
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading reports</div>;

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {['', 'PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'].map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(status)}
          >
            {status ? t(`status.${status.toLowerCase()}`) : t('all')}
          </Button>
        ))}
      </div>

      <div className="space-y-4">
        {data?.data?.map((report: any) => (
          <Card key={report.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">
                    {t('reportNumber')}: {report.reportNumber}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {t('order')}: #{report.order?.orderNumber}
                  </p>
                </div>
                {getStatusBadge(report.status)}
              </div>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">{t('reason')}:</span>
                  <span className="ml-2">{t(`reasons.${report.reason.toLowerCase()}`)}</span>
                </div>
                <div>
                  <span className="font-medium">{t('createdAt')}:</span>
                  <span className="ml-2">
                    {new Date(report.createdAt).toLocaleDateString(locale)}
                  </span>
                </div>
              </div>

              {report.description && (
                <div className="mt-4">
                  <span className="font-medium">{t('description')}:</span>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {report.description}
                  </p>
                </div>
              )}

              {report.adminNote && (
                <Alert className="mt-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>{t('adminNote')}:</strong> {report.adminNote}
                  </AlertDescription>
                </Alert>
              )}

              {report.evidenceUrls?.length > 0 && (
                <div className="mt-4">
                  <span className="font-medium">{t('evidence')}:</span>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {report.evidenceUrls.map((url: string, index: number) => (
                      <img
                        key={index}
                        src={url}
                        alt={`Evidence ${index + 1}`}
                        className="w-full h-20 object-cover rounded border cursor-pointer"
                        onClick={() => window.open(url, '_blank')}
                      />
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {!data?.data?.length && (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground">{t('noReports')}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
```

---

## 🏷️ Product Plans Features

### ProductPlansSelector

```tsx
// components/features/product/ProductPlansSelector.tsx
'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle, Clock } from 'lucide-react';

import { useProductPlans } from '@/hooks/useProduct';
import { formatCurrency } from '@/lib/utils/format';
import type { ProductPlan } from '@/types';

interface Props {
  productId: string;
  selectedPlan?: ProductPlan;
  onPlanSelect: (plan: ProductPlan) => void;
  locale: string;
}

export function ProductPlansSelector({
  productId,
  selectedPlan,
  onPlanSelect,
  locale
}: Props) {
  const t = useTranslations('product');
  const { data: plans, loading, error } = useProductPlans(productId);

  // Auto-select first plan if available
  useEffect(() => {
    if (plans?.data && plans.data.length > 0 && !selectedPlan) {
      onPlanSelect(plans.data[0]);
    }
  }, [plans, selectedPlan, onPlanSelect]);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="space-y-3">
            <Skeleton className="h-4 w-32" />
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-4">
          <p className="text-destructive text-sm">
            {t('plansLoadError')}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!plans?.data || plans.data.length <= 1) {
    return null; // Don't show selector if only 1 plan or no plans
  }

  const getPlanIcon = (type: string) => {
    switch (type) {
      case 'online':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'offline':
        return <Clock className="h-4 w-4 text-orange-500" />;
      default:
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  const getPlanDescription = (type: string) => {
    switch (type) {
      case 'online':
        return t('plans.online.description');
      case 'offline':
        return t('plans.offline.description');
      default:
        return '';
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-sm">{t('selectPlan')}</h3>
            <Badge variant="outline" className="text-xs">
              {plans.data.length} {t('plansAvailable')}
            </Badge>
          </div>

          <RadioGroup
            value={selectedPlan?.id || ''}
            onValueChange={(planId) => {
              const plan = plans.data.find(p => p.id === planId);
              if (plan) onPlanSelect(plan);
            }}
            className="space-y-2"
          >
            {plans.data.map((plan) => (
              <div key={plan.id} className="flex items-center space-x-3">
                <RadioGroupItem value={plan.id} id={plan.id} />

                <Label
                  htmlFor={plan.id}
                  className="flex-1 cursor-pointer"
                >
                  <Card
                    className={`transition-colors ${
                      selectedPlan?.id === plan.id
                        ? 'border-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    }`}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getPlanIcon(plan.planType)}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">
                                {plan.planNameVi}
                              </span>
                              {plan.planType === 'online' && (
                                <Badge variant="secondary" className="text-xs">
                                  {t('recommended')}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {getPlanDescription(plan.planType)}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-semibold text-sm">
                            {formatCurrency(plan.planPrice)}
                          </div>
                          {plan.stockCount !== undefined && (
                            <div className="text-xs text-muted-foreground">
                              {t('stock')}: {plan.stockCount}
                            </div>
                          )}
                        </div>
                      </div>

                      {plan.planType === 'offline' && (
                        <div className="mt-2 p-2 bg-orange-50 dark:bg-orange-950/20 rounded text-xs text-orange-700 dark:text-orange-300">
                          {t('plans.offline.note')}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      </CardContent>
    </Card>
  );
}
```

### Updated ProductCard with Plans

```tsx
// components/features/product/ProductCard.tsx (updated)
'use client';

import { memo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

import { ProductPlansSelector } from './ProductPlansSelector';
import { formatCurrency } from '@/lib/utils/format';
import { useCart } from '@/hooks/useCart';
import type { Product, ProductPlan } from '@/types';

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
  const [selectedPlan, setSelectedPlan] = useState<ProductPlan | undefined>();
  const [showPlans, setShowPlans] = useState(false);

  const name = locale === 'vi' ? product.nameVi : product.nameEn;
  const slug = locale === 'vi' ? product.slugVi : product.slugEn;
  const pathPrefix = locale === 'vi' ? 'tai-khoan' : 'accounts';

  // Use selected plan price, fallback to product price
  const displayPrice = selectedPlan?.planPrice || product.price;
  const displayOriginalPrice = product.originalPrice;

  const handleAddToCart = () => {
    // If product has plans, show selector
    if (product.hasVariants) {
      setShowPlans(true);
    } else {
      // Add base product to cart
      addItem(product);
    }
  };

  const handlePlanSelect = (plan: ProductPlan) => {
    setSelectedPlan(plan);
    setShowPlans(false);

    // Add to cart with selected plan
    const productWithPlan = {
      ...product,
      selectedPlan: plan,
      price: plan.planPrice,
    };
    addItem(productWithPlan);
  };

  return (
    <>
      <Card className="group overflow-hidden hover:shadow-lg transition-shadow">
        <Link href={`/${locale}/${pathPrefix}/${slug}`}>
          <div className="relative aspect-video">
            <Image
              src={product.thumbnail || '/placeholder.png'}
              alt={name}
              fill
              className="object-cover group-hover:scale-105 transition-transform"
            />
            {displayOriginalPrice && displayOriginalPrice > displayPrice && (
              <Badge className="absolute top-2 right-2" variant="destructive">
                -{Math.round((1 - displayPrice / displayOriginalPrice) * 100)}%
              </Badge>
            )}
            {selectedPlan && (
              <Badge className="absolute top-2 left-2" variant="secondary">
                {selectedPlan.planNameVi}
              </Badge>
            )}
          </div>
        </Link>

        <CardContent className="p-4">
          <h3 className="font-semibold line-clamp-2 mb-2">{name}</h3>

          <div className="flex items-center gap-2 mb-3">
            <span className="text-primary font-bold">
              {formatCurrency(displayPrice)}
            </span>
            {displayOriginalPrice && displayOriginalPrice > displayPrice && (
              <span className="text-muted-foreground line-through text-sm">
                {formatCurrency(displayOriginalPrice)}
              </span>
            )}
          </div>

          <div className="flex gap-2">
            {product.hasVariants ? (
              <Dialog open={showPlans} onOpenChange={setShowPlans}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex-1">
                    {selectedPlan ? t('changePlan') : t('selectPlan')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <ProductPlansSelector
                    productId={product.id}
                    selectedPlan={selectedPlan}
                    onPlanSelect={handlePlanSelect}
                    locale={locale}
                  />
                </DialogContent>
              </Dialog>
            ) : (
              <Button onClick={handleAddToCart} className="flex-1">
                {t('addToCart')}
              </Button>
            )}

            <Button variant="outline" size="sm">
              {t('quickView')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Plans Selector Dialog */}
      {showPlans && (
        <ProductPlansSelector
          productId={product.id}
          selectedPlan={selectedPlan}
          onPlanSelect={handlePlanSelect}
          locale={locale}
        />
      )}
    </>
  );
});
```

---

## 📂 Category Tree Features

### CategoryTree

```tsx
// components/features/category/CategoryTree.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ChevronDown, ChevronRight, Folder, FolderOpen } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useCategoryTree } from '@/hooks/useCategory';
import type { CategoryTreeNode } from '@/types';

interface CategoryTreeNode {
  id: string;
  nameVi: string;
  nameEn: string;
  slugVi: string;
  slugEn: string;
  parentId: string | null;
  children: CategoryTreeNode[];
}

interface Props {
  locale: string;
  className?: string;
}

export function CategoryTree({ locale, className }: Props) {
  const t = useTranslations('category');
  const { data: categories, loading } = useCategoryTree();

  if (loading) {
    return (
      <div className={cn('space-y-2', className)}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-6 bg-muted rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (!categories?.data) {
    return <div className="text-muted-foreground">{t('noCategories')}</div>;
  }

  return (
    <div className={cn('space-y-1', className)}>
      {categories.data.map((category) => (
        <CategoryNode
          key={category.id}
          category={category}
          locale={locale}
          level={0}
        />
      ))}
    </div>
  );
}

interface CategoryNodeProps {
  category: CategoryTreeNode;
  locale: string;
  level: number;
}

function CategoryNode({ category, locale, level }: CategoryNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level < 1); // Auto expand level 0
  const hasChildren = category.children && category.children.length > 0;

  const name = locale === 'vi' ? category.nameVi : category.nameEn;
  const slug = locale === 'vi' ? category.slugVi : category.slugEn;
  const pathPrefix = locale === 'vi' ? 'tai-khoan' : 'accounts';

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div>
      <Link
        href={`/${locale}/${pathPrefix}?categoryId=${category.id}`}
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors group',
          'text-sm'
        )}
        style={{ paddingLeft: `${level * 16 + 12}px` }}
      >
        {hasChildren ? (
          <button
            onClick={handleToggle}
            className="flex items-center justify-center w-4 h-4 hover:bg-muted-foreground/20 rounded"
          >
            {isExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </button>
        ) : (
          <div className="w-4" />
        )}

        {hasChildren ? (
          isExpanded ? (
            <FolderOpen className="h-4 w-4 text-blue-500" />
          ) : (
            <Folder className="h-4 w-4 text-blue-500" />
          )
        ) : (
          <div className="w-4 h-4 rounded-full bg-muted" />
        )}

        <span className="flex-1 truncate">{name}</span>

        {hasChildren && (
          <span className="text-xs text-muted-foreground">
            ({category.children.length})
          </span>
        )}
      </Link>

      {hasChildren && isExpanded && (
        <div className="ml-4">
          {category.children.map((child) => (
            <CategoryNode
              key={child.id}
              category={child}
              locale={locale}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

### CategoryBreadcrumb

```tsx
// components/features/category/CategoryBreadcrumb.tsx
'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ChevronRight, Home } from 'lucide-react';

import { useCategoryTree } from '@/hooks/useCategory';

interface Props {
  categoryId?: string;
  locale: string;
  className?: string;
}

export function CategoryBreadcrumb({ categoryId, locale, className }: Props) {
  const t = useTranslations('category');
  const { data: categories } = useCategoryTree();

  const buildBreadcrumb = (targetId: string): Array<{ id: string; nameVi: string; nameEn: string; slugVi: string; slugEn: string }> => {
    const path: any[] = [];

    const findCategoryAndParents = (categories: any[], id: string): any[] => {
      for (const category of categories) {
        if (category.id === id) {
          return [category];
        }
        if (category.children) {
          const childPath = findCategoryAndParents(category.children, id);
          if (childPath.length > 0) {
            return [category, ...childPath];
          }
        }
      }
      return [];
    };

    return findCategoryAndParents(categories?.data || [], targetId);
  };

  const breadcrumb = categoryId ? buildBreadcrumb(categoryId) : [];

  return (
    <nav className={`flex items-center space-x-1 text-sm text-muted-foreground ${className}`}>
      <Link
        href={`/${locale}`}
        className="flex items-center hover:text-foreground transition-colors"
      >
        <Home className="h-4 w-4" />
      </Link>

      <ChevronRight className="h-4 w-4" />

      <Link
        href={`/${locale}/tai-khoan`}
        className="hover:text-foreground transition-colors"
      >
        {t('accounts')}
      </Link>

      {breadcrumb.map((category, index) => (
        <div key={category.id} className="flex items-center">
          <ChevronRight className="h-4 w-4" />
          <span className="px-1">
            {locale === 'vi' ? category.nameVi : category.nameEn}
          </span>
        </div>
      ))}
    </nav>
  );
}
```

### Updated ProductFilter with Tree

```tsx
// components/features/product/ProductFilter.tsx (updated)
'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Filter } from 'lucide-react';

import { CategoryTree } from '../category/CategoryTree';

interface Props {
  locale: string;
}

export function ProductFilter({ locale }: Props) {
  const t = useTranslations('product');
  const router = useRouter();
  const searchParams = useSearchParams();

  const [priceRange, setPriceRange] = useState([0, 10000000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    searchParams.get('categoryIds')?.split(',') || []
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [isCategoryOpen, setIsCategoryOpen] = useState(true);

  const applyFilters = () => {
    const params = new URLSearchParams();

    if (selectedCategories.length > 0) {
      params.set('categoryIds', selectedCategories.join(','));
    }

    if (priceRange[0] > 0) params.set('minPrice', String(priceRange[0]));
    if (priceRange[1] < 10000000) params.set('maxPrice', String(priceRange[1]));
    params.set('sortBy', sortBy);

    router.push(`?${params.toString()}`);
  };

  const clearFilters = () => {
    setPriceRange([0, 10000000]);
    setSelectedCategories([]);
    setSortBy('createdAt');
    router.push('/');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          {t('filters')}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Categories */}
        <Collapsible open={isCategoryOpen} onOpenChange={setIsCategoryOpen}>
          <CollapsibleTrigger className="flex items-center justify-between w-full">
            <h3 className="font-medium">{t('categories')}</h3>
            <ChevronDown className={`h-4 w-4 transition-transform ${isCategoryOpen ? 'rotate-180' : ''}`} />
          </CollapsibleTrigger>

          <CollapsibleContent className="mt-3">
            <CategoryTree locale={locale} />
          </CollapsibleContent>
        </Collapsible>

        {/* Price Range */}
        <div>
          <h3 className="font-medium mb-3">{t('priceRange')}</h3>
          <Slider
            value={priceRange}
            onValueChange={setPriceRange}
            max={10000000}
            min={0}
            step={100000}
            className="mb-3"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{priceRange[0].toLocaleString('vi-VN')} VND</span>
            <span>{priceRange[1].toLocaleString('vi-VN')} VND</span>
          </div>
        </div>

        {/* Sort */}
        <div>
          <h3 className="font-medium mb-3">{t('sortBy')}</h3>
          <div className="space-y-2">
            {[
              { value: 'createdAt', label: t('newest') },
              { value: 'price', label: t('priceLowToHigh') },
              { value: '-price', label: t('priceHighToLow') },
              { value: 'soldCount', label: t('bestSelling') },
              { value: 'viewCount', label: t('mostViewed') },
            ].map((option) => (
              <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                <Checkbox
                  checked={sortBy === option.value}
                  onCheckedChange={(checked) => {
                    if (checked) setSortBy(option.value);
                  }}
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button onClick={applyFilters} className="flex-1">
            {t('applyFilters')}
          </Button>
          <Button onClick={clearFilters} variant="outline">
            {t('clearFilters')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
```

---

## 🌐 WEBAPP Service Detail Page

### CategoryPage — WEBAPP Branch

> **File**: `app/[locale]/(main)/[domainSlug]/[categorySlug]/page.tsx`

Khi `domainCode === 'WEBAPP'`, trang CategoryPage render một dạng landing page premium cho dịch vụ web/app development, thay vì grid sản phẩm thông thường.

### Architecture

```
CategoryPage
  ├── domainCode === 'WEBAPP'
  │   ├── Hero Section (gradient background + service name + feature badges)
  │   ├── Instructions Panel (service.instructionsVi / instructionsEn)
  │   ├── Pricing Cards (3 tiers from service.pricingOptions)
  │   ├── Why Choose Us (4 benefit cards)
  │   └── Bottom CTA (Chat + Contact buttons)
  │
  ├── domainCode === 'ACCOUNT'  → ProductGrid
  ├── domainCode === 'SERVICE'  → Service cards grid
  └── domainCode === 'SKIN'     → Skin cards grid
```

### Data Fetching

```typescript
// Fetch services for WEBAPP domain
const { data: services } = useQuery({
  queryKey: ['services', 'category', category?.id],
  queryFn: async () => {
    const res = await apiClient.get('/topup/services', {
      params: { categoryId: category?.id },
    });
    return Array.isArray(data) ? data : (data?.data || []);
  },
  enabled: !!category?.id && (domainCode === 'SERVICE' || domainCode === 'WEBAPP'),
});

// WEBAPP uses first service as primary
const service = (services || [])[0];
const pricingOptions = service?.pricingOptions || [];
```

### Hero Section

```tsx
<motion.div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-700 p-8 sm:p-12">
  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
    {getName(service || category)}
  </h1>
  <p className="text-cyan-100 text-base sm:text-lg max-w-2xl">
    {getDescription(category)}
  </p>
  {/* Feature badges with icons: Zap, Shield, Clock, Star */}
  <div className="flex flex-wrap gap-3">
    {badges.map(...)}
  </div>
</motion.div>
```

### Pricing Cards

```tsx
// 3-column responsive grid
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
  {pricingOptions.map((pkg, index) => {
    const pkgName = locale === 'vi' ? (pkg.nameVi || pkg.name) : pkg.name;
    const features = locale === 'vi' ? pkg.features : (pkg.featuresEn || pkg.features);
    const isPopular = index === 1; // Middle tier is "popular"

    return (
      <motion.div className={`rounded-2xl border-2 p-6 sm:p-8 ${
        isPopular ? 'border-primary scale-[1.02]' : 'border-border'
      }`}>
        {isPopular && <div className="badge">🔥 MOST POPULAR</div>}
        <h3>{pkgName}</h3>
        <div className="text-3xl font-extrabold text-primary">{formatPrice(pkg.price)}</div>
        {pkg.priceUsd && <p>≈ ${pkg.priceUsd} USD</p>}
        <ul>{features.map(f => <li><Check /> {f}</li>)}</ul>
        <Button onClick={() => router.push(`/topup/${serviceSlug}`)}>
          Order Now <ArrowRight />
        </Button>
      </motion.div>
    );
  })}
</div>
```

### Why Choose Us Section

4 benefit cards bao gồm:
- 🚀 Giao hàng nhanh / Fast Delivery
- 💎 Chất lượng cao / Premium Quality
- 🔒 Bảo hành miễn phí / Free Warranty
- 💬 Hỗ trợ 24/7 / 24/7 Support

### Imports Used

```typescript
import { Check, Star, Zap, Clock, Shield, MessageCircle, ArrowRight, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useRouteResolver } from '@/hooks/useRouteResolver';
```

### Routes

| URL | Category | Service |
|-----|----------|---------|
| `/vi/lam-web/lam-website` | Làm Website | 🌐 Làm Website Trọn Gói |
| `/vi/lam-web/fix-code-ai` | Fix Code / AI | 🤖 Fix Code & AI Optimization |
| `/vi/lam-web/lam-app-mobile` | Làm App Mobile | 📱 Làm App Mobile (iOS & Android) |

---

## 🛡️ Access Control Features

### Permission System (View/Edit Granularity)

Hệ thống phân quyền hỗ trợ 3 format permission:

| Format | Ý nghĩa | Ví dụ |
|--------|---------|-------|
| `key:view` | Chỉ xem, không sửa | `blog:view` |
| `key:edit` | Xem + Thêm/Sửa/Xóa | `blog:edit` |
| `key` | Legacy full access (= view + edit) | `blog` |

### Shared Permission Utility

```typescript
// lib/permissions.ts
import { hasAccess, canView, canEdit, getFirstPermittedRoute } from '@/lib/permissions';

// Kiểm tra user có quyền truy cập page không (view hoặc edit)
hasAccess(permissions, 'blog');     // true nếu có blog, blog:view, hoặc blog:edit

// Kiểm tra user có quyền chỉnh sửa không
canEdit(permissions, 'blog');       // true nếu có blog hoặc blog:edit

// Lấy trang đầu tiên user có quyền (dùng khi redirect)
getFirstPermittedRoute(permissions); // '/admin/blog'
```

### Route Protection (Admin Layout)

```
/admin           → requires 'dashboard' permission
/admin/orders    → requires 'orders' permission
/admin/blog      → requires 'blog' permission
/admin/access-control → SUPER_ADMIN only
```

- SUPER_ADMIN bypass tất cả permission checks
- ADMIN/STAFF không có quyền dashboard → redirect đến trang đầu tiên được phép
- ADMIN/STAFF không có quyền nào → redirect về trang chủ `/`

### AdminSidebar Filtering

Sidebar chỉ hiển thị các menu items mà user có quyền (view hoặc edit).
Dashboard không còn luôn hiển thị — chỉ hiển thị khi có `dashboard:view` hoặc `dashboard:edit`.

### Access Control Page (SUPER_ADMIN only)

- Mỗi permission có 2 checkbox: **View** (xanh dương) và **Edit** (cam)
- Tick Edit tự động tick View
- Bỏ tick View sẽ bỏ cả Edit
- Grant Group / Grant All cấp cả view + edit
- Chat permissions vẫn dùng format đơn giản (không có view/edit)

### Permission Groups

| Group | Permissions |
|-------|-------------|
| Dashboard & Analytics | dashboard, logs |
| Products & Catalog | products, inventory, domain_types, categories, skins, import |
| Orders & Finance | orders, topup_orders, withdrawals, deposit_promotions |
| Users & Content | users, blog, comments |
| System | settings |
| Chat Support | chat:general, chat:order, chat:service:*, chat:domain:* |
| Orders & Finance | service_projects (WEBAPP project management) |

---

## Service Projects Features

### Admin Portal (`/admin/service-projects`)

**List Page:**
- 4 stats cards: Pending Review, In Progress, Awaiting Payment, Revenue This Month
- Filter bar: search, status dropdown, service type, date range
- Toggle between Table view and Kanban view
- Table columns: Project#, Customer, Service, Price, Status, Progress, Created, Actions
- Kanban columns: PENDING, QUOTED, DEPOSIT_PAID, IN_PROGRESS, REVIEW, COMPLETED
- Pagination support

**Detail Page (`/admin/service-projects/[id]`):**
- Visual timeline stepper (7 steps from Submitted to Completed)
- Left column (70%): Project chat with customer (real-time messaging, system messages)
- Right column (30%): Info panels
  - Customer info (name, email, phone)
  - Requirements viewer (JSON key-value display)
  - Pricing & Payment (deposit/milestone/final with paid status indicators)
  - Progress editor (percent slider + note, save button)
  - Delivery editor (preview URL, delivery note)
  - Contextual action buttons per status

**Admin Actions per Status:**
| Status | Available Actions |
|--------|------------------|
| PENDING | Send Quote (price + days + note) |
| DEPOSIT_PAID | Start Work |
| IN_PROGRESS | Send for Review, Send Milestone |
| REVISION | Resubmit Delivery (shows revision count) |
| FINAL_PAYMENT | Waiting indicator |
| Any (active) | Cancel with reason + optional refund |

### Customer Pages

**My Projects (`/dashboard/service-projects`):**
- List of customer's projects with status badges, progress bars
- Action-needed indicators (orange warning for states requiring customer action)
- Click through to project detail

**Project Detail (`/dashboard/service-projects/[id]`):**
- Timeline stepper matching admin view
- Action banners for each state:
  - QUOTED: Pay Deposit button with price breakdown
  - REVIEW: Approve / Request Revision buttons
  - FINAL_PAYMENT: Pay & Complete button
- Info cards: Quoted Price, Progress, Est. Delivery
- Chat thread with admin
- Revision dialog with note and counter

### Order Form (`/service-projects/new` page)

Entry points:
- Trang domain "Làm Website" (`/lam-web`) hiện CTA "Đặt dịch vụ ngay" với 3 nút dẫn tới form
- URL hỗ trợ query param `?type=WEB_DEV` / `CODE_FIX` / `MOBILE_APP` để tự chọn dịch vụ
- Dashboard sidebar "Đơn dịch vụ WEBAPP" -> nút "Đặt dịch vụ mới"

Multi-step form (4 steps):
1. Chọn loại dịch vụ (3 card: Fix Code, Web Dev, Mobile App) + bảng giá tham khảo
2. Dynamic requirement form per service type:
   - **CODE_FIX**: Repository URL, branch, problem description, expected outcome, tech stack selector, priority, deadline
   - **WEB_DEV**: Purpose, page count, feature selector, design reference, content ready, domain/hosting, deadline
   - **MOBILE_APP**: Platform, app type, core features, design reference, backend needed, push notifications, deadline
3. Review all information
4. Terms & conditions acceptance + submit

> **Lưu ý**: `ServiceProjectForm.tsx` component cũ đã xóa, thay bằng `service-projects/new/page.tsx`.

### Data Model

ServiceProject dùng `serviceType` (String: `CODE_FIX` / `WEB_DEV` / `MOBILE_APP`) trực tiếp, KHÔNG liên kết với `GameTopupService`. Hệ thống hoàn toàn tách biệt với Topup.

### API Client (`service-projects.api.ts`)

Centralized API module with methods for both customer and admin operations.

---

*Last updated: 2026-02-27*
