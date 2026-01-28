
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { ServicesAdminTable } from '@/components/features/admin/services/ServicesAdminTable';
import { ServiceFormModal } from '@/components/features/admin/services/ServiceFormModal';

export default function AdminServicesPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingService, setEditingService] = useState<any>(null);

    const handleCreate = () => {
        setEditingService(null);
        setIsModalOpen(true);
    };

    const handleEdit = (service: any) => {
        setEditingService(service);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Services Management</h2>
                    <p className="text-muted-foreground">
                        Manage game top-up services, packages, and configurations.
                    </p>
                </div>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" /> Add Service
                </Button>
            </div>

            <ServicesAdminTable onEdit={handleEdit} />

            {isModalOpen && (
                <ServiceFormModal
                    open={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    service={editingService}
                />
            )}
        </div>
    );
}
