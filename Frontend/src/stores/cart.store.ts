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
    addItem: (product: Product) => void;
    removeItem: (productId: string) => void;
    clearCart: () => void;
    totalPrice: () => number;
    itemCount: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (product) => {
                const items = get().items;
                const exists = items.find((item) => item.product.id === product.id);

                if (exists) {
                    toast.info('Sản phẩm đã có trong giỏ hàng');
                    return;
                }

                set({ items: [...items, { product, quantity: 1 }] });
                toast.success('Đã thêm vào giỏ hàng');
            },

            removeItem: (productId) => {
                set({ items: get().items.filter((item) => item.product.id !== productId) });
                toast.success('Đã xóa sản phẩm khỏi giỏ hàng');
            },

            clearCart: () => set({ items: [] }),

            totalPrice: () => get().items.reduce((total, item) => total + item.product.price * item.quantity, 0),

            itemCount: () => get().items.reduce((count, item) => count + item.quantity, 0),
        }),
        {
            name: 'cart-storage',
            storage: createJSONStorage(() => typeof window !== 'undefined' ? localStorage : sessionStorage),
        }
    )
);
