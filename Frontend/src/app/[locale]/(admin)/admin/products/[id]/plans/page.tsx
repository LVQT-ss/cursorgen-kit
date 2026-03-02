'use client';

import { useEffect, use } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MultiImageUpload } from '@/components/ui/MultiImageUpload';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { apiClient } from '@/lib/api/client';

interface PlanFormData {
      planNameVi: string;
      planNameEn: string;
      planType: string;
      price: number;
      images: string[];
}

export default function ProductPlansPage({ params }: { params: Promise<{ id: string }> }) {
      const { id: productId } = use(params);
      const router = useRouter();
      const queryClient = useQueryClient();

      // Fetch parent product
      const { data: productData, isLoading } = useQuery({
            queryKey: ['product', productId],
            queryFn: () => productsApi.getProductById(productId),
            enabled: !!productId
      });

      // Fetch children (plans)
      const { data: plansData, refetch: refetchPlans } = useQuery({
            queryKey: ['product-plans', productId],
            queryFn: async () => {
                  const res = await apiClient.get(`/products/${productId}/plans`);
                  return (res as any).data || [];
            },
            enabled: !!productId
      });

      const product = productData?.data || productData;
      const plans = plansData || product?.children || [];

      // Form for adding new plan
      const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<PlanFormData>({
            defaultValues: {
                  planNameVi: '',
                  planNameEn: '',
                  planType: '',
                  price: 0,
                  images: [],
            }
      });

      const images = watch('images');

      // Create plan mutation
      const createPlanMutation = useMutation({
            mutationFn: async (data: PlanFormData) => {
                  return apiClient.post('/products', {
                        nameVi: `${product?.nameVi || product?.name} ${data.planNameVi}`,
                        nameEn: `${product?.nameEn || product?.name} ${data.planNameEn}`,
                        planNameVi: data.planNameVi,
                        planNameEn: data.planNameEn,
                        planType: data.planType,
                        price: Number(data.price),
                        planPrice: Number(data.price),
                        parentProductId: productId,
                        categoryId: product?.categoryId,
                        type: product?.type || 'GAME_ACCOUNT',
                        images: data.images,
                        thumbnail: data.images?.[0] || null,
                  });
            },
            onSuccess: () => {
                  toast.success('Plan created!');
                  reset();
                  refetchPlans();
                  queryClient.invalidateQueries({ queryKey: ['product', productId] });
            },
            onError: (error: any) => {
                  toast.error(error?.response?.data?.message || 'Failed to create plan');
            }
      });

      const onSubmit = (data: PlanFormData) => {
            createPlanMutation.mutate(data);
      };

      if (isLoading) return <div>Loading...</div>;

      return (
            <div className="max-w-4xl mx-auto space-y-6">
                  {/* Header */}
                  <div className="flex items-center gap-4">
                        <Link href="/admin/products">
                              <Button variant="ghost" size="icon">
                                    <ArrowLeft className="w-5 h-5" />
                              </Button>
                        </Link>
                        <div>
                              <h2 className="text-2xl font-bold">Manage Plans</h2>
                              <p className="text-muted-foreground">
                                    Product: {product?.nameVi || product?.name}
                              </p>
                        </div>
                  </div>

                  {/* Existing Plans */}
                  <div className="border rounded-lg p-4">
                        <h3 className="font-semibold mb-4">Existing Plans ({plans.length})</h3>
                        {plans.length === 0 ? (
                              <p className="text-muted-foreground text-sm">No plans yet.</p>
                        ) : (
                              <div className="grid gap-3">
                                    {plans.map((plan: any) => (
                                          <div key={plan.id} className="flex items-center gap-4 p-3 border rounded-lg bg-muted/30">
                                                {/* Plan Thumbnail */}
                                                <div className="w-16 h-16 rounded overflow-hidden bg-muted flex-shrink-0">
                                                      {plan.thumbnail ? (
                                                            <img src={plan.thumbnail} alt={plan.planNameVi || plan.nameVi || plan.planNameEn || plan.nameEn || 'Plan'} className="w-full h-full object-cover" />
                                                      ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                                                                  No img
                                                            </div>
                                                      )}
                                                </div>

                                                {/* Plan Info */}
                                                <div className="flex-1 min-w-0">
                                                      <div className="font-medium truncate">{plan.planNameVi || plan.nameVi}</div>
                                                      <div className="text-sm text-muted-foreground">{plan.planType}</div>
                                                      <div className="text-sm font-semibold text-primary">
                                                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(plan.price)}
                                                      </div>
                                                </div>

                                                {/* Actions */}
                                                <Link href={`/admin/products/edit/${plan.id}`}>
                                                      <Button variant="outline" size="sm">Edit</Button>
                                                </Link>
                                          </div>
                                    ))}
                              </div>
                        )}
                  </div>

                  {/* Add New Plan Form */}
                  <form onSubmit={handleSubmit(onSubmit)} className="border rounded-lg p-6 space-y-4">
                        <h3 className="font-semibold text-lg">Add New Plan</h3>

                        <div className="space-y-2">
                              <Label>Plan Images</Label>
                              <MultiImageUpload
                                    value={images}
                                    onChange={(urls) => setValue('images', urls)}
                                    maxImages={3}
                                    folder="products"
                              />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                    <Label>Plan Name (VI) *</Label>
                                    <Input
                                          {...register('planNameVi', { required: 'Required' })}
                                          placeholder="e.g. 1 Tháng, 3 Tháng..."
                                    />
                                    {errors.planNameVi && <span className="text-red-500 text-xs">{errors.planNameVi.message}</span>}
                              </div>
                              <div className="space-y-2">
                                    <Label>Plan Name (EN)</Label>
                                    <Input
                                          {...register('planNameEn')}
                                          placeholder="e.g. 1 Month, 3 Months..."
                                    />
                              </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                    <Label>Plan Type *</Label>
                                    <Input
                                          {...register('planType', { required: 'Required' })}
                                          placeholder="e.g. 1M, 3M, 1Y..."
                                    />
                                    {errors.planType && <span className="text-red-500 text-xs">{errors.planType.message}</span>}
                              </div>
                              <div className="space-y-2">
                                    <Label>Price (VND) *</Label>
                                    <Input
                                          type="number"
                                          {...register('price', { required: 'Required', min: 0 })}
                                    />
                                    {errors.price && <span className="text-red-500 text-xs">{errors.price.message}</span>}
                              </div>
                        </div>

                        <div className="flex justify-end">
                              <Button type="submit" disabled={createPlanMutation.isPending}>
                                    {createPlanMutation.isPending ? 'Creating...' : 'Add Plan'}
                              </Button>
                        </div>
                  </form>
            </div>
      );
}
