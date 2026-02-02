
'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { ServicesAdminTable } from '@/components/features/admin/services/ServicesAdminTable';
import { ServiceFormModal } from '@/components/features/admin/services/ServiceFormModal';
import { PricingOptionsModal } from '@/components/features/admin/services/PricingOptionsModal';

export default function AdminServicesPage() {
    const searchParams = useSearchParams();
    const initialTypeFilter = searchParams.get('type') || 'ALL';

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingService, setEditingService] = useState<any>(null);
    const [isPricingOpen, setIsPricingOpen] = useState(false);
    const [pricingService, setPricingService] = useState<any>(null);

    const handleCreate = () => {
        setEditingService(null);
        setIsModalOpen(true);
    };

    const handleEdit = (service: any) => {
        setEditingService(service);
        setIsModalOpen(true);
    };

    const handleEditPricing = (service: any) => {
        setPricingService(service);
        setIsPricingOpen(true);
    };

    // Get title based on filter
    const getTitle = () => {
        switch (initialTypeFilter) {
            case 'UID_ONLY': return 'Game Topup Services';
            case 'LINK_ONLY': return 'Social Media Services';
            case 'CREDENTIALS': return 'Boosting Services';
            default: return 'Services Management';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">{getTitle()}</h2>
                    <p className="text-muted-foreground">
                        Manage game top-up services, packages, and configurations.
                    </p>
                </div>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" /> Add Service
                </Button>
            </div>

            <ServicesAdminTable
                onEdit={handleEdit}
                onEditPricing={handleEditPricing}
                initialTypeFilter={initialTypeFilter}
            />

            {isModalOpen && (
                <ServiceFormModal
                    open={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    service={editingService}
                />
            )}

            <PricingOptionsModal
                isOpen={isPricingOpen}
                onClose={() => setIsPricingOpen(false)}
                service={pricingService}
            />
        </div>
    );
}
