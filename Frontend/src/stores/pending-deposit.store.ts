import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const DEPOSIT_EXPIRY_MS = 30 * 60 * 1000; // 30 minutes (matches backend window)

interface PendingDeposit {
      amount: number;
      qrCode: string;
      checkoutUrl: string;
      paymentId: string;
      createdAt: number; // timestamp
}

interface PendingDepositStore {
      pending: PendingDeposit | null;
      dialogOpen: boolean;

      setPending: (deposit: PendingDeposit) => void;
      clearPending: () => void;
      openDialog: () => void;
      closeDialog: () => void;
}

export const usePendingDepositStore = create<PendingDepositStore>()(
      persist(
            (set, get) => ({
                  pending: null,
                  dialogOpen: false,

                  setPending: (deposit) => set({ pending: deposit }),
                  clearPending: () => set({ pending: null }),
                  openDialog: () => set({ dialogOpen: true }),
                  closeDialog: () => set({ dialogOpen: false }),
            }),
            {
                  name: 'pending-deposit', // localStorage key
                  // Only persist the pending deposit, not dialogOpen
                  partialize: (state) => ({ pending: state.pending }),
                  // Auto-clear expired deposits on rehydration (page refresh)
                  onRehydrateStorage: () => (state) => {
                        if (state?.pending) {
                              const elapsed = Date.now() - state.pending.createdAt;
                              if (elapsed >= DEPOSIT_EXPIRY_MS) {
                                    state.clearPending();
                              }
                        }
                  },
            },
      ),
);
