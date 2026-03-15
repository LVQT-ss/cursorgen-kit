import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Product } from '@/types';
import { toast } from 'sonner';

export interface CartItem {
    product: Product;
    quantity: number;
}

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

// Helper to get current locale from URL path
const getLocaleText = (vi: string, en: string): string => {
    if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        if (path.startsWith('/vi')) return vi;
    }
    return en;
};

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            isCartOpen: false,

            addItem: (product) => {
                const items = get().items;
                const exists = items.find((item) => item.product.id === product.id);

                if (exists) {
                    toast.info(getLocaleText('Sản phẩm đã có trong giỏ hàng', 'Product already in cart'));
                    set({ isCartOpen: true }); // Open cart so user can see existing item
                    return;
                }

                set({ items: [...items, { product, quantity: 1 }], isCartOpen: true });
                toast.success(getLocaleText('Đã thêm vào giỏ hàng', 'Added to cart'));
            },

            removeItem: (productId) => {
                set({ items: get().items.filter((item) => item.product.id !== productId) });
                toast.success(getLocaleText('Đã xóa sản phẩm khỏi giỏ hàng', 'Removed from cart'));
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
            storage: createJSONStorage(() => typeof window !== 'undefined' ? localStorage : sessionStorage),
            partialize: (state) => ({ items: state.items }), // Don't persist isCartOpen
        }
    )
);
