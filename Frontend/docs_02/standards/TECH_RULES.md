# Frontend Tech Rules - KeyHay

## 🎯 **Core Stack & Architecture**

### **Framework & Language**
- **Framework**: Next.js 16.1.4 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS 4.x + shadcn/ui
- **State Management**: Zustand 5.x + React Query
- **Internationalization**: next-intl 4.x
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

## 🔔 **2. NOTIFICATION SYSTEM (useNotifications Hook)**

### **useNotifications Hook**
```typescript
// hooks/useNotifications.ts
// Single hook that manages WebSocket connection + API fetching for notifications.
// Connects via socket.io-client, joins user room, and handles real-time events.

export function useNotifications(): UseNotificationsReturn {
    // Fetches existing notifications from API on mount
    // Connects WebSocket for real-time push (order events, chat, payments)
    // Shows toast notifications via sonner based on event type
    // Returns: { isConnected, notifications, unreadCount, markAsRead, markAllAsRead }
}
```

### **Notification Rules**
- ✅ **Critical events**: WebSocket instant (order created, payment, completion, cancellation)
- ✅ **Initial load**: Fetches recent notifications from API on mount
- ✅ **Real-time**: Socket.io connection with auto-reconnect
- ✅ **Unread count**: Computed from local notification state
- ✅ **Toast feedback**: Context-aware toasts via sonner (success/warning/info per event type)

---

## 🛒 **3. CART SYSTEM (Zustand + LocalStorage)**

### **Cart Store Implementation**
```typescript
// stores/cart.store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface CartState {
    items: CartItem[];
    isCartOpen: boolean;
    addItem: (product: Product) => void;
    removeItem: (productId: string) => void;
    clearCart: () => void;
    totalPrice: () => number;
    itemCount: () => number;
    openCart: () => void;
    closeCart: () => void;
    toggleCart: () => void;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            isCartOpen: false,

            addItem: (product) => {
                const items = get().items;
                const exists = items.find((item) => item.product.id === product.id);
                if (exists) {
                    toast.info('Product already in cart');
                    set({ isCartOpen: true });
                    return;
                }
                set({ items: [...items, { product, quantity: 1 }], isCartOpen: true });
                toast.success('Added to cart');
            },

            removeItem: (productId) => {
                set({ items: get().items.filter((item) => item.product.id !== productId) });
            },

            clearCart: () => set({ items: [] }),
            totalPrice: () => get().items.reduce((total, item) => total + item.product.price * item.quantity, 0),
            itemCount: () => get().items.reduce((count, item) => count + item.quantity, 0),
            openCart: () => set({ isCartOpen: true }),
            closeCart: () => set({ isCartOpen: false }),
            toggleCart: () => set({ isCartOpen: !get().isCartOpen }),
        }),
        {
            name: 'cart-storage',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ items: state.items }),
        }
    )
);
```

### **Cart Rules**
- ✅ **Storage**: LocalStorage via Zustand persist (persistent across sessions)
- ✅ **Real-time**: Zustand reactive state for UI updates
- ✅ **Cart UI**: isCartOpen state with openCart/closeCart/toggleCart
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

### **Server-Side Metadata (App Router)**
```typescript
// app/[locale]/accounts/[slug]/page.tsx
import { Metadata } from 'next';

interface Props {
  params: { locale: string; slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = params;
  const product = await getProduct(slug, locale);

  if (!product) {
    return { title: 'Product Not Found' };
  }

  const title = locale === 'vi' ? product.nameVi : product.nameEn;
  const description = locale === 'vi' ? product.descriptionVi : product.descriptionEn;

  return {
    title: `${title} | KeyHay`,
    description: description?.substring(0, 160),
    alternates: {
      canonical: locale === 'vi'
        ? `/vi/tai-khoan/${product.slugVi}`
        : `/en/accounts/${product.slugEn}`,
      languages: {
        vi: `/vi/tai-khoan/${product.slugVi}`,
        en: `/en/accounts/${product.slugEn}`,
      },
    },
    openGraph: {
      title: `${title} | KeyHay`,
      description: description?.substring(0, 160),
      images: [{ url: product.thumbnail || '/default-product.jpg' }],
      locale: locale,
      alternateLocales: locale === 'vi' ? ['en'] : ['vi'],
    },
  };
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
  const siteName = 'KeyHay';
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
// Error monitoring is handled via console logging and error boundaries.
// No external error tracking service (e.g. Sentry) is currently configured.
// Errors are caught by ErrorBoundary components and logged to console.
// API errors are handled by axios interceptors with user-friendly toast messages.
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
- ✅ **Monitoring**: Console logging + error boundaries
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

### **Offline Data Caching**
```typescript
// Offline data caching is handled via Dexie.js (IndexedDB), NOT via PWA/service workers.
// See Section 1 (Caching System) for the version-based caching implementation.
// No service worker, manifest.json, or next-pwa is currently installed.
```

### **Mobile Optimization Rules**
- ✅ **Mobile-first**: Design for mobile, enhance for desktop
- ✅ **Touch targets**: Minimum 44px for iOS, 48px for Android
- ✅ **Swipe gestures**: Native-feeling interactions
- ✅ **Network awareness**: Adapt to connection speed
- ✅ **Offline caching**: Dexie.js (IndexedDB) for data caching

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

**This comprehensive Frontend Tech Rules document ensures KeyHay delivers a world-class user experience with optimal performance, accessibility, and maintainability.**

**Last updated: 2026-01-23**