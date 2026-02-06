'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { depositPromotionsApi, type DepositPromotion, type CreateDepositPromotionDto } from '@/lib/api/admin/deposit-promotions.api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Loader2, Plus, Trash2 } from 'lucide-react';

export default function DepositPromotionsPage() {
  const t = useTranslations();
  const [promotions, setPromotions] = useState<DepositPromotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState<CreateDepositPromotionDto>({
    nameVi: '',
    nameEn: '',
    descriptionVi: '',
    descriptionEn: '',
    discountPercent: 20,
    minAmount: 100000,
    maxBonus: 1000000,
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    isActive: true,
  });

  useEffect(() => {
    loadPromotions();
  }, []);

  const loadPromotions = async () => {
    try {
      setLoading(true);
      const data = await depositPromotionsApi.getAll();
      setPromotions(data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load promotions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      await depositPromotionsApi.create(formData);
      toast.success('Promotion created successfully');
      setShowForm(false);
      resetForm();
      loadPromotions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create promotion');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id: string) => {
    if (!confirm('Are you sure you want to deactivate this promotion?')) return;

    try {
      await depositPromotionsApi.deactivate(id);
      toast.success('Promotion deactivated');
      loadPromotions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to deactivate promotion');
    }
  };

  const resetForm = () => {
    setFormData({
      nameVi: '',
      nameEn: '',
      descriptionVi: '',
      descriptionEn: '',
      discountPercent: 20,
      minAmount: 100000,
      maxBonus: 1000000,
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      isActive: true,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Deposit Promotions</h1>
          <p className="text-muted-foreground">Manage deposit discount promotions</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          {showForm ? 'Cancel' : 'Create Promotion'}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Promotion</CardTitle>
            <CardDescription>Set up a new deposit discount promotion</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nameVi">Name (Vietnamese)</Label>
                  <Input
                    id="nameVi"
                    value={formData.nameVi}
                    onChange={(e) => setFormData({ ...formData, nameVi: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nameEn">Name (English)</Label>
                  <Input
                    id="nameEn"
                    value={formData.nameEn}
                    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="descriptionVi">Description (Vietnamese)</Label>
                  <Textarea
                    id="descriptionVi"
                    value={formData.descriptionVi}
                    onChange={(e) => setFormData({ ...formData, descriptionVi: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="descriptionEn">Description (English)</Label>
                  <Textarea
                    id="descriptionEn"
                    value={formData.descriptionEn}
                    onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="discountPercent">Discount % (0-100)</Label>
                  <Input
                    id="discountPercent"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.discountPercent}
                    onChange={(e) => setFormData({ ...formData, discountPercent: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minAmount">Min Amount (VND)</Label>
                  <Input
                    id="minAmount"
                    type="number"
                    min="0"
                    value={formData.minAmount}
                    onChange={(e) => setFormData({ ...formData, minAmount: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxBonus">Max Bonus (VND)</Label>
                  <Input
                    id="maxBonus"
                    type="number"
                    min="0"
                    value={formData.maxBonus}
                    onChange={(e) => setFormData({ ...formData, maxBonus: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date (Optional)</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>

              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Create Promotion
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {promotions.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No promotions found. Create one to get started.
            </CardContent>
          </Card>
        ) : (
          promotions.map((promo) => (
            <Card key={promo.id} className={!promo.isActive ? 'opacity-60' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{promo.nameVi} / {promo.nameEn}</CardTitle>
                    <CardDescription>
                      {promo.discountPercent}% discount
                      {promo.minAmount && ` • Min: ${promo.minAmount.toLocaleString()} VND`}
                      {promo.maxBonus && ` • Max bonus: ${promo.maxBonus.toLocaleString()} VND`}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {promo.isActive && (
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                        Active
                      </span>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeactivate(promo.id)}
                      disabled={!promo.isActive}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Start Date</p>
                    <p className="font-medium">{new Date(promo.startDate).toLocaleDateString()}</p>
                  </div>
                  {promo.endDate && (
                    <div>
                      <p className="text-muted-foreground">End Date</p>
                      <p className="font-medium">{new Date(promo.endDate).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
                {(promo.descriptionVi || promo.descriptionEn) && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground">{promo.descriptionVi || promo.descriptionEn}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
