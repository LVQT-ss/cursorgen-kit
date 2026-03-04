'use client';

import { usePendingDepositStore } from '@/stores/pending-deposit.store';
import { DepositDialog } from './DepositDialog';
import { useAuthStore } from '@/stores/auth.store';

export function GlobalDepositDialog() {
      const { dialogOpen, closeDialog } = usePendingDepositStore();
      const user = useAuthStore((s) => s.user);
      const refreshUser = useAuthStore((s) => s.refreshUser);

      if (!user) return null;

      return (
            <DepositDialog
                  open={dialogOpen}
                  onOpenChange={(open) => {
                        if (!open) closeDialog();
                  }}
                  onDepositSuccess={() => {
                        refreshUser();
                  }}
            />
      );
}
