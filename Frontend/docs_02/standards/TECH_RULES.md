# Frontend Tech Rules - DailyAcc247

## 🎯 **Core Stack & Architecture**

### **Framework & Language**
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: Zustand + React Query + RxJS
- **Build Tool**: Next.js built-in (Webpack)

### **Performance Targets**
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **First Input Delay**: < 100ms
- **Cumulative Layout Shift**: < 0.1
- **Bundle Size**: < 100KB (initial), < 200KB (total)

---

## 🗄️ **1. CACHING SYSTEM (Version-based Caching)**

### **Response Query Cache Implementation**
```typescript
// lib/db/query-cache.ts
import { db, CACHE_TTL } from './index';

export async function getCachedQuery<T>(
    key: string,
    fetchFn: () => Promise<T>,
    options?: { forceRefresh?: boolean; ttl?: number }
): Promise<T> {
    const table = db.response_cache;
    const ttl = options?.ttl || CACHE_TTL;

    // 1. Try to get from Cache
    const cachedItem = await table.get(key);
    let shouldFetch = false;

    // 2. Check Expiry
    if (!cachedItem) {
        shouldFetch = true;
    } else {
        const isExpired = Date.now() - cachedItem.cachedAt > ttl;

        if (isExpired) {
            // 3. Version Check (Phase 1: Sync API)
            // Ask backend: "What is the latest version of data?"
            const versions = await syncApi.getVersions();
            const remoteVersion = getVersionForKey(key, versions);

            // Only fetch if Server Version > Local Cached Time
            if (remoteVersion > cachedItem.cachedAt) {
                console.log(`[Cache] Version mismatch. Fetching new data...`);
                shouldFetch = true;
            } else {
                console.log(`[Cache] Data still fresh. Renewing TTL.`);
                await table.update(key, { cachedAt: Date.now() });
                return cachedItem.data;
            }
        }
    }

    if (!shouldFetch && cachedItem) {
        return cachedItem.data as T;
    }

    // 4. Fetch from Network (if needed)
    const freshData = await fetchFn();
    
    // 5. Update Cache
    table.put({ key, data: freshData, cachedAt: Date.now() });
    
    return freshData;
}
```

### **Cache Rules**
- ✅ **Strategy**: Version-based Caching (Sync API Check)
- ✅ **Uniqueness**: Cache key based on request parameters (e.g. `products-page1-cat5`)
- ✅ **TTL**: 24 hours default, overrideable per query
- ✅ **Storage**: IndexedDB (Dexie) `response_cache` table
- ✅ **Offline**: Serves stale cache if network fails

---

## 🔔 **2. NOTIFICATION SYSTEM (Hybrid WebSocket + Polling)**

### **Notification Cache Manager**
```typescript
// lib/cache/notification-cache.ts
export class NotificationCacheManager {
  private readonly CACHE_KEY = 'notifications';
  private readonly CACHE_TTL = 24 * 60 * 60 * 1000;

  async getNotifications(forceRefresh = false): Promise<Notification[]> {
    const cached = await this.getCachedNotifications();

    if (!cached || forceRefresh || this.isExpired(cached)) {
      return await this.fetchAndCacheNotifications();
    }

    return cached.data;
  }

  async getUnreadCount(): Promise<{ total: number; highPriority: number }> {
    const notifications = await this.getNotifications();
    const unread = notifications.filter(n => !n.isRead);

    return {
      total: unread.length,
      highPriority: unread.filter(n => n.priority === 'HIGH').length
    };
  }

  async markAsRead(notificationId: string): Promise<void> {
    // Update cache immediately
    const notifications = await this.getNotifications();
    const updated = notifications.map(n =>
      n.id === notificationId ? { ...n, isRead: true } : n
    );

    await this.saveToCache(updated);

    // Sync with server
    try {
      await api.put(`/notifications/${notificationId}/read`);
    } catch (error) {
      console.warn('Failed to sync read status:', error);
    }
  }

  async invalidateCache(): Promise<void> {
    localStorage.removeItem(this.CACHE_KEY);
    queryClient.invalidateQueries(['notifications']);
  }

  private async fetchAndCacheNotifications(): Promise<Notification[]> {
    const response = await api.get('/notifications?limit=50');
    const notifications = response.data;

    await this.saveToCache(notifications);
    return notifications;
  }
}
```

### **WebSocket Manager**
```typescript
// lib/websocket/notification-socket.ts
export class NotificationWebSocketManager {
  private socket: Socket | null = null;

  connect(token: string): void {
    if (this.socket?.connected) return;

    this.socket = io(process.env.NEXT_PUBLIC_WS_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      timeout: 5000,
    });

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    // Critical business events
    this.socket.on('order:placed', (data) => {
      showToast('Đặt hàng thành công!', 'success');
      notificationCache.invalidateCache();
      updateOrderStatus(data.orderId, 'PLACED');
    });

    this.socket.on('order:completed', (data) => {
      showToast('Nhận hàng thành công!', 'success');
      notificationCache.invalidateCache();
      showAccountCredentials(data.deliveredData);
    });

    this.socket.on('payment:failed', (data) => {
      showToast(`Thanh toán thất bại: ${data.reason}`, 'error');
      notificationCache.invalidateCache();
    });

    // Connection management
    this.socket.on('connect', () => {
      pollingManager?.stop();
    });

    this.socket.on('disconnect', () => {
      pollingManager?.start();
    });
  }
}
```

### **Smart Polling Fallback**
```typescript
// lib/polling/notification-polling.ts
export class NotificationPollingManager {
  private intervalId: NodeJS.Timeout | null = null;
  private readonly POLLING_INTERVAL = 10 * 60 * 1000; // 10 minutes

  start(): void {
    if (this.intervalId) return;

    this.intervalId = setInterval(async () => {
      try {
        const cacheStats = await notificationCache.getCacheStats();
        if (cacheStats?.status === 'stale') {
          await notificationCache.getNotifications(true);
        }
      } catch (error) {
        console.warn('Notification polling failed:', error);
      }
    }, this.POLLING_INTERVAL);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
```

### **Notification Rules**
- ✅ **Critical events**: WebSocket instant (order placed, payment, delivery)
- ✅ **Regular updates**: Smart polling 10 minutes
- ✅ **Cache TTL**: 24 hours cho non-critical
- ✅ **Unread count**: Cached locally, updated on events
- ✅ **Offline support**: Works with cached notifications

---

## 🛒 **3. CART SYSTEM (LocalStorage-based)**

### **Cart Service Implementation**
```typescript
// lib/services/cart.service.ts
export interface CartItem {
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPrice: number;
  addedAt: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly CART_KEY = 'dailyacc247_cart';
  private cartItems = new BehaviorSubject<CartItem[]>([]);

  cartItems$ = this.cartItems.asObservable();

  constructor() {
    this.loadFromLocalStorage();
  }

  addToCart(product: Product, quantity = 1): void {
    const currentItems = this.cartItems.value;
    const existingIndex = currentItems.findIndex(
      item => item.productId === product.id
    );

    if (existingIndex >= 0) {
      currentItems[existingIndex].quantity += quantity;
    } else {
      currentItems.push({
        productId: product.id,
        productName: product.nameVi || product.nameEn,
        productSku: product.sku,
        quantity,
        unitPrice: product.price,
        addedAt: Date.now(),
      });
    }

    this.saveToLocalStorage(currentItems);
    this.cartItems.next([...currentItems]);
  }

  removeFromCart(productId: string): void {
    const filtered = this.cartItems.value.filter(
      item => item.productId !== productId
    );
    this.saveToLocalStorage(filtered);
    this.cartItems.next(filtered);
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const currentItems = this.cartItems.value;
    const itemIndex = currentItems.findIndex(
      item => item.productId === productId
    );

    if (itemIndex >= 0) {
      currentItems[itemIndex].quantity = quantity;
      this.saveToLocalStorage(currentItems);
      this.cartItems.next([...currentItems]);
    }
  }

  clearCart(): void {
    this.saveToLocalStorage([]);
    this.cartItems.next([]);
  }

  getTotalItems(): number {
    return this.cartItems.value.reduce((sum, item) => sum + item.quantity, 0);
  }

  getTotalPrice(): number {
    return this.cartItems.value.reduce(
      (sum, item) => sum + (item.unitPrice * item.quantity),
      0
    );
  }

  validateCart(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const items = this.cartItems.value;

    if (items.length === 0) {
      errors.push('Giỏ hàng trống');
    }

    return { valid: errors.length === 0, errors };
  }

  exportForCheckout(): any {
    return {
      items: this.cartItems.value.map(item => ({
        productId: item.productId,
        productSku: item.productSku,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      total: this.getTotalPrice(),
      itemCount: this.getTotalItems(),
    };
  }

  private loadFromLocalStorage(): void {
    try {
      const stored = localStorage.getItem(this.CART_KEY);
      if (stored) {
        const items = JSON.parse(stored);
        if (Array.isArray(items)) {
          this.cartItems.next(items);
        }
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
      this.clearCart();
    }
  }

  private saveToLocalStorage(items: CartItem[]): void {
    try {
      localStorage.setItem(this.CART_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save cart:', error);
      alert('Không thể lưu giỏ hàng. Bộ nhớ trình duyệt đầy.');
    }
  }
}
```

### **Cart Rules**
- ✅ **Storage**: LocalStorage (persistent across sessions)
- ✅ **Real-time**: RxJS observables cho UI updates
- ✅ **Validation**: Pre-checkout validation
- ✅ **Offline**: Works completely offline
- ✅ **Sync**: Only sync khi checkout (POST /orders)

---

## 🔐 **4. AUTH SYSTEM ENHANCEMENT**

### **Optimized Login Flow**
```typescript
// BEFORE: 5 separate API calls
const handleLogin = async (email, password) => {
  // 1. POST /auth/login
  const loginResponse = await api.post('/auth/login', { email, password });
  setTokens(loginResponse.data.tokens);
  setUser(loginResponse.data.user);

  // 2. GET /auth/me (duplicate user data)
  const userResponse = await api.get('/auth/me');
  setUser(userResponse.data);

  // 3. GET /wallet
  const walletResponse = await api.get('/wallet');
  setWallet(walletResponse.data);

  // 4. GET /notifications
  const notifResponse = await api.get('/notifications');
  setNotifications(notifResponse.data);

  // 5. GET /cart (if applicable)
  // Total: 5 API calls, 3-5 seconds
};

// AFTER: 1 optimized API call
const handleLogin = async (email, password) => {
  // Single API call with bundled data
  const response = await api.post('/auth/login', { email, password });

  const { user, tokens, wallet, notifications } = response.data;

  // Set all data at once
  setTokens(tokens);
  setUser(user);
  setWallet(wallet);
  setNotifications(notifications);

  // Total: 1 API call, instant UI
};
```

### **Auth State Management**
```typescript
// stores/auth.store.ts
interface AuthState {
  user: User | null;
  tokens: Tokens | null;
  wallet: Wallet | null;
  notifications: Notification[];
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  tokens: null,
  wallet: null,
  notifications: [],
  isAuthenticated: false,
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true });

    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, tokens, wallet, notifications } = response.data;

      // Set all data
      set({
        user,
        tokens,
        wallet,
        notifications,
        isAuthenticated: true,
        isLoading: false
      });

      // Persist tokens
      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);

    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    // Clear all auth data
    set({
      user: null,
      tokens: null,
      wallet: null,
      notifications: [],
      isAuthenticated: false
    });

    // Clear persisted data
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');

    // Disconnect WebSocket
    notificationSocket.disconnect();
  }
}));
```

### **Token Refresh Logic**
```typescript
// lib/auth/token-refresh.ts
export class TokenRefreshManager {
  private refreshPromise: Promise<Tokens> | null = null;

  async getValidTokens(): Promise<Tokens> {
    const tokens = getStoredTokens();

    if (!tokens) {
      throw new Error('No tokens available');
    }

    // Check if access token is expired
    if (this.isTokenExpired(tokens.access)) {
      // If already refreshing, wait for it
      if (this.refreshPromise) {
        return await this.refreshPromise;
      }

      // Start refresh
      this.refreshPromise = this.refreshTokens(tokens.refresh);

      try {
        const newTokens = await this.refreshPromise;
        storeTokens(newTokens);
        return newTokens;
      } finally {
        this.refreshPromise = null;
      }
    }

    return tokens;
  }

  private async refreshTokens(refreshToken: string): Promise<Tokens> {
    const response = await api.post('/auth/refresh', {
      refreshToken
    });

    return response.data;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }
}
```

### **Auth Rules**
- ✅ **Login optimization**: 1 API call thay vì 5
- ✅ **Bundled response**: user + wallet + notifications
- ✅ **Token management**: Auto refresh, secure storage
- ✅ **WebSocket connection**: Connect sau khi login thành công
- ✅ **Logout cleanup**: Clear all data và disconnect

---

## ⚡ **5. PERFORMANCE OPTIMIZATIONS**

### **Lazy Loading & Code Splitting**
```typescript
// Dynamic imports for heavy components
const ProductGrid = dynamic(() => import('@/components/ProductGrid'), {
  loading: () => <Skeleton />,
  ssr: false // Client-side only if heavy
});

const CheckoutPage = dynamic(() => import('@/pages/CheckoutPage'), {
  loading: () => <PageSkeleton />
});

// Route-based code splitting (automatic with App Router)
export default function ProductsPage() {
  // This creates separate chunk for products page
  return <ProductGrid />;
}
```

### **Image Optimization**
```typescript
// Use Next.js Image component
import Image from 'next/image';

<Image
  src={product.thumbnail}
  alt={product.nameVi}
  width={300}
  height={200}
  priority={index < 6} // Above-the-fold images
  placeholder="blur" // Blur placeholder
  quality={85} // Quality optimization
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
/>
```

### **Critical Data Preloading**
```typescript
// Preload critical data on app start
// _app.tsx
useEffect(() => {
  // Phase 1: Critical data (blocking)
  const loadCritical = async () => {
    try {
      // Load categories (navigation)
      await versionCache.getCachedOrFetch('categories', () =>
        categoriesApi.getAll()
      );

      // Load essential user data if logged in
      if (isLoggedIn) {
        await loadUserEssentials();
      }
    } catch (error) {
      console.warn('Critical data loading failed:', error);
    }
  };

  loadCritical();

  // Phase 2: Non-critical data (background)
  setTimeout(() => {
    loadSecondaryData();
  }, 1000);
}, []);
```

### **Progressive Loading**
```typescript
// Component with progressive enhancement
function ProductList() {
  const [phase, setPhase] = useState<'loading' | 'basic' | 'enhanced'>('loading');

  // Phase 1: Basic list (fast)
  const { data: basicProducts } = useQuery({
    queryKey: ['products', 'basic'],
    queryFn: () => fetchBasicProducts(), // Only essential fields
    onSuccess: () => setPhase('basic')
  });

  // Phase 2: Enhanced data (after basic render)
  const { data: enhancedProducts } = useQuery({
    queryKey: ['products', 'enhanced'],
    queryFn: () => fetchEnhancedProducts(), // Reviews, ratings, etc.
    enabled: phase === 'basic',
    onSuccess: () => setPhase('enhanced')
  });

  if (phase === 'loading') return <SkeletonList />;
  if (phase === 'basic') return <BasicProductList products={basicProducts} />;
  return <EnhancedProductList products={enhancedProducts} />;
}
```

### **Performance Rules**
- ✅ **Lazy loading**: Heavy components load on demand
- ✅ **Code splitting**: Separate chunks for routes/features
- ✅ **Image optimization**: Next.js Image + WebP + responsive
- ✅ **Preloading**: Critical data loads first
- ✅ **Progressive enhancement**: Basic → Enhanced experience

---

## 🔍 **6. SEO & ACCESSIBILITY**

### **Server-Side Rendering**
```typescript
// pages/products/[slug].tsx
export async function getServerSideProps({ params }) {
  try {
    // Fetch data on server for SEO
    const product = await productsApi.getBySlug(params.slug);
    const relatedProducts = await productsApi.getRelated(product.id);

    return {
      props: {
        product,
        relatedProducts,
        // SEO metadata
        seo: {
          title: product.nameVi,
          description: product.descriptionVi,
          image: product.thumbnail,
          url: `https://dailyacc247.com/products/${params.slug}`
        }
      }
    };
  } catch (error) {
    return {
      notFound: true
    };
  }
}

// Component with SEO
export default function ProductPage({ product, relatedProducts, seo }) {
  return (
    <>
      <SEO
        title={seo.title}
        description={seo.description}
        image={seo.image}
        url={seo.url}
        type="product"
      />
      <ProductDetail product={product} related={relatedProducts} />
    </>
  );
}
```

### **Dynamic Meta Tags**
```typescript
// components/common/SEO.tsx
interface SEOProps {
  title: string;
  description: string;
  image?: string;
  url: string;
  type?: 'website' | 'article' | 'product';
}

export function SEO({ title, description, image, url, type = 'website' }: SEOProps) {
  const siteName = 'DailyAcc247';
  const fullTitle = `${title} | ${siteName}`;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image || '/default-og.jpg'} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteName} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image || '/default-og.jpg'} />

      {/* Additional SEO */}
      <link rel="canonical" href={url} />
      <meta name="robots" content="index, follow" />
    </>
  );
}
```

### **Accessibility Compliance (WCAG 2.1)**
```typescript
// Accessible form components
function LoginForm() {
  return (
    <form
      onSubmit={handleSubmit}
      role="form"
      aria-labelledby="login-heading"
    >
      <h2 id="login-heading">Đăng nhập tài khoản</h2>

      <div>
        <label htmlFor="email">Email:</label>
        <input
          id="email"
          type="email"
          aria-describedby="email-error"
          aria-invalid={!!errors.email}
          required
        />
        {errors.email && (
          <span id="email-error" role="alert">
            {errors.email}
          </span>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        aria-describedby="submit-status"
      >
        {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>

      <div id="submit-status" aria-live="polite">
        {submitMessage}
      </div>
    </form>
  );
}

// Keyboard navigation
function ProductCard({ product }) {
  return (
    <article
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onProductClick(product);
        }
      }}
      onClick={() => onProductClick(product)}
      aria-label={`Xem chi tiết sản phẩm ${product.nameVi}`}
    >
      {/* Content */}
    </article>
  );
}
```

### **SEO Rules**
- ✅ **SSR**: Critical pages render on server
- ✅ **Meta tags**: Dynamic Open Graph, Twitter Cards
- ✅ **Structured data**: JSON-LD cho products
- ✅ **Performance**: Core Web Vitals optimization
- ✅ **Mobile-friendly**: Responsive design

---

## 🚨 **7. ERROR HANDLING & MONITORING**

### **Global Error Boundary**
```typescript
// components/common/ErrorBoundary.tsx
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log to monitoring service
    errorReporting.captureException(error, {
      contexts: {
        react: {
          componentStack: errorInfo.componentStack,
        },
      },
    });

    // Report to user
    console.error('Application error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="error-boundary">
          <h2>Đã xảy ra lỗi</h2>
          <p>Xin vui lòng tải lại trang hoặc liên hệ hỗ trợ.</p>
          <button onClick={() => window.location.reload()}>
            Tải lại trang
          </button>
          {process.env.NODE_ENV === 'development' && (
            <details>
              <summary>Error Details (Dev Only)</summary>
              <pre>{this.state.error?.toString()}</pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

// Wrap app in _app.tsx
export default function App({ Component, pageProps }) {
  return (
    <ErrorBoundary>
      <Component {...pageProps} />
    </ErrorBoundary>
  );
}
```

### **Network Error Handling**
```typescript
// lib/api/client.ts with retry logic
import axiosRetry from 'axios-retry';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
});

axiosRetry(apiClient, {
  retries: 3,
  retryDelay: (retryCount) => retryCount * 1000,
  retryCondition: (error) => {
    // Retry on network errors, 5xx errors
    return axiosRetry.isNetworkError(error) ||
           axiosRetry.isRetryableError(error) ||
           error.response?.status >= 500;
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle different error types
    if (error.code === 'NETWORK_ERROR') {
      showToast('Mất kết nối mạng. Vui lòng kiểm tra và thử lại.', 'error');
    } else if (error.response?.status === 401) {
      // Token expired, redirect to login
      redirectToLogin();
    } else if (error.response?.status === 429) {
      showToast('Quá nhiều yêu cầu. Vui lòng đợi và thử lại.', 'warning');
    } else if (error.response?.status >= 500) {
      showToast('Lỗi máy chủ. Vui lòng thử lại sau.', 'error');
    }

    // Log to monitoring
    errorReporting.captureException(error);

    return Promise.reject(error);
  }
);
```

### **Loading States**
```typescript
// components/common/LoadingStates.tsx
function PageSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-gray-200 rounded h-64"></div>
        ))}
      </div>
    </div>
  );
}

function ButtonSkeleton() {
  return (
    <div className="animate-pulse bg-gray-200 rounded h-10 w-24"></div>
  );
}

// Usage with React Query
function ProductList() {
  const { data, isLoading, error } = useProducts();

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorMessage error={error} />;

  return <ProductGrid products={data} />;
}
```

### **Error Monitoring**
```typescript
// lib/monitoring/error-reporting.ts
import * as Sentry from '@sentry/nextjs';

export const errorReporting = {
  init() {
    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      environment: process.env.NODE_ENV,
      tracesSampleRate: 1.0,
      replaysOnErrorSampleRate: 1.0,
      replaysSessionSampleRate: 0.1,
    });
  },

  captureException(error, context = {}) {
    Sentry.captureException(error, {
      contexts: {
        custom: context
      }
    });
  },

  captureMessage(message, level = 'info', context = {}) {
    Sentry.captureMessage(message, level, {
      contexts: {
        custom: context
      }
    });
  },

  setUser(user) {
    Sentry.setUser({
      id: user.id,
      email: user.email,
      username: user.fullName
    });
  }
};

// Initialize in _app.tsx
if (typeof window !== 'undefined') {
  errorReporting.init();
}
```

### **Performance Monitoring**
```typescript
// lib/monitoring/performance.ts
export const performanceMonitoring = {
  init() {
    // Core Web Vitals
    if (typeof window !== 'undefined') {
      this.trackWebVitals();
      this.trackRouteChanges();
    }
  },

  trackWebVitals() {
    // Track FCP, LCP, FID, CLS
    new WebVitalsReporter(({ name, value }) => {
      // Send to analytics
      analytics.track('web_vitals', {
        metric: name,
        value: Math.round(value),
        path: window.location.pathname
      });

      // Send to monitoring
      if (value > this.getThreshold(name)) {
        errorReporting.captureMessage(
          `Poor ${name}: ${value}`,
          'warning',
          { metric: name, value, path: window.location.pathname }
        );
      }
    });
  },

  getThreshold(metric) {
    const thresholds = {
      FCP: 1800, // 1.8s
      LCP: 2500, // 2.5s
      FID: 100,  // 100ms
      CLS: 0.1   // 0.1
    };
    return thresholds[metric] || 0;
  },

  trackRouteChanges() {
    // Track page views and route changes
    router.events.on('routeChangeComplete', (url) => {
      analytics.page(url);
    });
  }
};
```

### **Error Handling Rules**
- ✅ **Global boundaries**: Catch all React errors
- ✅ **Network retries**: Auto retry failed requests
- ✅ **User feedback**: Clear error messages
- ✅ **Monitoring**: Sentry error tracking
- ✅ **Performance**: Core Web Vitals monitoring

---

## 📱 **8. RESPONSIVE DESIGN & MOBILE OPTIMIZATION**

### **Mobile-First Approach**
```typescript
// Tailwind responsive classes
function ProductCard({ product }) {
  return (
    <div className="
      w-full                    // Mobile: full width
      sm:w-1/2                  // Small screens: 50%
      md:w-1/3                  // Medium screens: 33%
      lg:w-1/4                  // Large screens: 25%
      xl:w-1/5                  // Extra large: 20%
      p-4
    ">
      {/* Content */}
    </div>
  );
}
```

### **Touch Interactions**
```typescript
// Touch-friendly components
function MobileButton({ onClick, children }) {
  return (
    <button
      onClick={onClick}
      onTouchStart={(e) => {
        // Prevent double-tap zoom on iOS
        e.preventDefault();
      }}
      className="
        min-h-[44px]            // iOS minimum touch target
        min-w-[44px]
        px-4 py-2
        active:bg-gray-100      // Touch feedback
        select-none             // Prevent text selection
      "
    >
      {children}
    </button>
  );
}

// Swipe gestures for mobile
import { useSwipeable } from 'react-swipeable';

function ProductGallery({ images }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handlers = useSwipeable({
    onSwipedLeft: () => setCurrentIndex(prev => Math.min(prev + 1, images.length - 1)),
    onSwipedRight: () => setCurrentIndex(prev => Math.max(prev - 1, 0)),
    preventScrollOnSwipe: true,
    trackMouse: true // Allow mouse swipe for desktop testing
  });

  return (
    <div {...handlers} className="overflow-hidden">
      <img
        src={images[currentIndex]}
        className="w-full h-64 object-cover"
        alt="Product image"
      />
    </div>
  );
}
```

### **Slow Network Optimization**
```typescript
// Progressive image loading
function OptimizedImage({ src, alt, ...props }) {
  const [imageSrc, setImageSrc] = useState('/placeholder.jpg');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Check network speed
    const connection = navigator.connection ||
                      navigator.mozConnection ||
                      navigator.webkitConnection;

    if (connection && connection.effectiveType === 'slow-2g') {
      // Load low-quality image first
      setImageSrc(src.replace(/\.(jpg|png|webp)$/, '_low.$1'));
    } else {
      // Load full quality
      setImageSrc(src);
    }
  }, [src]);

  return (
    <img
      src={imageSrc}
      alt={alt}
      onLoad={() => setIsLoaded(true)}
      className={`${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity`}
      {...props}
    />
  );
}

// Conditional loading based on network
function ConditionalComponent({ children, fallback }) {
  const [isSlowNetwork, setIsSlowNetwork] = useState(false);

  useEffect(() => {
    const connection = navigator.connection;
    if (connection) {
      setIsSlowNetwork(['slow-2g', '2g'].includes(connection.effectiveType));

      connection.addEventListener('change', () => {
        setIsSlowNetwork(['slow-2g', '2g'].includes(connection.effectiveType));
      });
    }
  }, []);

  // Skip heavy features on slow networks
  if (isSlowNetwork) {
    return fallback || <div>Simplified version for slow networks</div>;
  }

  return children;
}
```

### **PWA Features**
```typescript
// public/sw.js - Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('dailyacc247-v1').then((cache) => {
      return cache.addAll([
        '/',
        '/manifest.json',
        '/offline.html',
        // Cache critical resources
      ]);
    })
  );
});

self.addEventListener('fetch', (event) => {
  // Network-first for API calls
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .catch(() => {
          // Return cached response or offline fallback
          return caches.match('/offline.html');
        })
    );
  }

  // Cache-first for static assets
  event.respondWith(
    caches.match(event.request)
      .then((response) => response || fetch(event.request))
  );
});

// Background sync for failed requests
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});
```

### **Mobile Optimization Rules**
- ✅ **Mobile-first**: Design for mobile, enhance for desktop
- ✅ **Touch targets**: Minimum 44px for iOS, 48px for Android
- ✅ **Swipe gestures**: Native-feeling interactions
- ✅ **Network awareness**: Adapt to connection speed
- ✅ **PWA ready**: Offline functionality, app-like experience

---

## 📊 **IMPLEMENTATION CHECKLIST**

### **Phase 1 (Critical - Implement First)**
- [ ] Version-based caching system
- [ ] Hybrid notification system
- [ ] LocalStorage cart service
- [ ] Optimized auth flow

### **Phase 2 (Performance - Implement Second)**
- [ ] Lazy loading & code splitting
- [ ] SEO optimization & meta tags
- [ ] Error handling & monitoring
- [ ] Progressive loading

### **Phase 3 (Polish - Implement Last)**
- [ ] Accessibility compliance
- [ ] PWA features & offline support
- [ ] Advanced performance monitoring
- [ ] Mobile gesture optimizations

---

## 🎯 **SUCCESS METRICS**

**Frontend must achieve:**
- ⚡ **< 1.5s First Contentful Paint**
- 🖼️ **< 2.5s Largest Contentful Paint**
- 👆 **< 100ms First Input Delay**
- 📱 **95+ Lighthouse Performance Score**
- ♿ **WCAG 2.1 AA Accessibility Compliance**
- 📊 **< 100KB Initial Bundle Size**

---

## 🚨 **RED FLAGS - STOP AND FIX**

### **Performance Issues:**
- ❌ FCP > 2s → Optimize critical path
- ❌ LCP > 3s → Fix largest content
- ❌ Bundle > 150KB → Code splitting needed
- ❌ Lighthouse < 90 → Performance audit required

### **User Experience Issues:**
- ❌ No loading states → Add skeletons
- ❌ Errors not handled → Add error boundaries
- ❌ Mobile broken → Fix responsive design
- ❌ SEO poor → Add SSR and meta tags

### **Code Quality Issues:**
- ❌ TypeScript errors → Fix strict mode
- ❌ No tests → Add unit tests
- ❌ Bundle size large → Tree shaking
- ❌ Accessibility fails → WCAG compliance

---

**This comprehensive Frontend Tech Rules document ensures DailyAcc247 delivers a world-class user experience with optimal performance, accessibility, and maintainability.**

**Last updated: 2026-01-23**