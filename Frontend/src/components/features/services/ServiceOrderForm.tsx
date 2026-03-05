'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
      ArrowLeft, ArrowRight, Check, Code, Globe, Smartphone,
      Loader2, AlertCircle, Wallet
} from 'lucide-react';
import { serviceProjectsApi } from '@/lib/api/service-projects.api';
import { walletApi } from '@/lib/api/wallet.api';
import { useAuthStore } from '@/stores/auth.store';
import Link from 'next/link';
import { useFormatPrice } from '@/hooks/useFormatPrice';

type ServiceType = 'CODE_FIX' | 'WEB_DEV' | 'MOBILE_APP' | null;

// ============ localStorage persistence ============
const STORAGE_KEY = 'service_order_form_draft';

function saveDraft(data: any) {
      try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, savedAt: Date.now() }));
      } catch { }
}

function loadDraft(): any | null {
      try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const data = JSON.parse(raw);
            // Expire after 24h
            if (Date.now() - data.savedAt > 24 * 60 * 60 * 1000) {
                  localStorage.removeItem(STORAGE_KEY);
                  return null;
            }
            return data;
      } catch {
            return null;
      }
}

function clearDraft() {
      try { localStorage.removeItem(STORAGE_KEY); } catch { }
}

// ============ i18n helpers ============
const t = (locale: string, vi: string, en: string) => locale === 'vi' ? vi : en;

const SUBMISSION_FEE: Record<string, number> = {
      Basic: 50_000,
      Standard: 100_000,
      Premium: 200_000,
};

const FIELD_LABELS: Record<string, Record<string, string>> = {
      vi: {
            purpose: 'Mục đích website',
            numberOfPages: 'Số lượng trang',
            domainHosting: 'Domain / Hosting',
            designReference: 'Website tham khảo',
            contentReady: 'Đã có nội dung sẵn',
            repositoryUrl: 'Link Repository',
            problemDescription: 'Mô tả vấn đề',
            expectedOutcome: 'Kết quả mong muốn',
            currentStack: 'Tech Stack hiện tại',
            platform: 'Nền tảng',
            appType: 'Loại ứng dụng',
            coreFeatures: 'Tính năng cốt lõi',
            deadline: 'Thời hạn',
            priority: 'Ưu tiên',
            additionalNotes: 'Ghi chú thêm',
      },
      en: {
            purpose: 'Website Purpose',
            numberOfPages: 'Number of Pages',
            domainHosting: 'Domain / Hosting',
            designReference: 'Reference Website',
            contentReady: 'Content Ready',
            repositoryUrl: 'Repository URL',
            problemDescription: 'Problem Description',
            expectedOutcome: 'Expected Outcome',
            currentStack: 'Current Tech Stack',
            platform: 'Platform',
            appType: 'App Type',
            coreFeatures: 'Core Features',
            deadline: 'Deadline',
            priority: 'Priority',
            additionalNotes: 'Additional Notes',
      },
};

const VALUE_LABELS: Record<string, Record<string, Record<string, string>>> = {
      vi: {
            purpose: {
                  ecommerce: 'E-commerce / Bán hàng',
                  portfolio: 'Portfolio / Giới thiệu',
                  landing_page: 'Landing Page',
                  blog: 'Blog / Tin tức',
                  saas: 'SaaS / Web App',
                  social: 'Mạng xã hội',
                  other: 'Khác',
            },
            domainHosting: {
                  have: 'Đã có sẵn',
                  need_buy: 'Cần mua',
                  need_help: 'Cần tư vấn',
            },
            priority: {
                  normal: 'Bình thường',
                  urgent: 'Gấp',
                  flexible: 'Linh hoạt',
            },
            platform: {
                  ios: 'iOS',
                  android: 'Android',
                  both: 'Cả hai (iOS & Android)',
                  cross_platform: 'Cross-platform',
            },
      },
      en: {
            purpose: {
                  ecommerce: 'E-commerce / Online Store',
                  portfolio: 'Portfolio / Showcase',
                  landing_page: 'Landing Page',
                  blog: 'Blog / News',
                  saas: 'SaaS / Web App',
                  social: 'Social Network',
                  other: 'Other',
            },
            domainHosting: {
                  have: 'Already have',
                  need_buy: 'Need to buy',
                  need_help: 'Need consultation',
            },
            priority: {
                  normal: 'Normal',
                  urgent: 'Urgent',
                  flexible: 'Flexible',
            },
            platform: {
                  ios: 'iOS',
                  android: 'Android',
                  both: 'Both (iOS & Android)',
                  cross_platform: 'Cross-platform',
            },
      },
};

function getFieldLabel(locale: string, key: string): string {
      return FIELD_LABELS[locale]?.[key] || FIELD_LABELS['en']?.[key] || key.replace(/([A-Z])/g, ' $1').trim();
}

function getValueLabel(locale: string, key: string, value: any): string {
      if (typeof value === 'boolean') return value ? t(locale, 'Có', 'Yes') : t(locale, 'Không', 'No');
      const strVal = String(value);
      if (VALUE_LABELS[locale]?.[key]?.[strVal]) return VALUE_LABELS[locale][key][strVal];
      return strVal;
}

const TECH_STACK_OPTIONS = [
      'React', 'Next.js', 'Vue.js', 'Angular', 'NestJS', 'Express.js',
      'Python', 'Django', 'Flask', 'Laravel', 'PHP', 'Java', 'Spring Boot',
      'React Native', 'Flutter', 'Swift', 'Kotlin', 'TypeScript', 'Node.js',
      'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker', 'AWS',
];

const WEB_FEATURES = [
      'Authentication', 'CMS', 'Payment Gateway', 'SEO', 'Admin Panel',
      'Email System', 'Chat/Messaging', 'Search', 'Analytics', 'Multi-language',
      'Responsive Design', 'Dark Mode', 'Social Login', 'File Upload', 'API Integration',
];

const SERVICE_INFO = {
      CODE_FIX: {
            icon: Code,
            titleVi: 'Sửa Code / AI',
            titleEn: 'Fix Code / AI',
            descVi: 'Sửa lỗi, tối ưu code, thêm tính năng',
            descEn: 'Bug fixes, code optimization, add features',
            color: 'border-purple-300 dark:border-purple-700',
            bg: 'bg-purple-50 dark:bg-purple-950/30',
            iconColor: 'text-purple-600',
      },
      WEB_DEV: {
            icon: Globe,
            titleVi: 'Làm Website',
            titleEn: 'Web Development',
            descVi: 'Thiết kế và phát triển website chuyên nghiệp',
            descEn: 'Design and build professional websites',
            color: 'border-blue-300 dark:border-blue-700',
            bg: 'bg-blue-50 dark:bg-blue-950/30',
            iconColor: 'text-blue-600',
      },
      MOBILE_APP: {
            icon: Smartphone,
            titleVi: 'Làm App Mobile',
            titleEn: 'Mobile App',
            descVi: 'Phát triển ứng dụng iOS / Android',
            descEn: 'Develop iOS / Android applications',
            color: 'border-green-300 dark:border-green-700',
            bg: 'bg-green-50 dark:bg-green-950/30',
            iconColor: 'text-green-600',
      },
};



export function ServiceOrderForm() {
      const router = useRouter();
      const locale = useLocale();
      const { isAuthenticated } = useAuthStore();
      const { formatPrice: formatVND } = useFormatPrice();

      // Load draft from localStorage on mount
      const draft = typeof window !== 'undefined' ? loadDraft() : null;

      const [step, setStep] = useState(draft?.step || 1);
      const [serviceType, setServiceType] = useState<ServiceType>(draft?.serviceType || null);
      const [selectedTier, setSelectedTier] = useState<string | null>(draft?.selectedTier || null);
      const [requirements, setRequirements] = useState<Record<string, any>>(draft?.requirements || {});
      const [selectedTech, setSelectedTech] = useState<string[]>(draft?.selectedTech || []);
      const [selectedFeatures, setSelectedFeatures] = useState<string[]>(draft?.selectedFeatures || []);
      const [termsAccepted, setTermsAccepted] = useState(false);

      const totalSteps = 4;

      // Auto-save to localStorage whenever form state changes
      const persistState = useCallback(() => {
            saveDraft({ step, serviceType, selectedTier, requirements, selectedTech, selectedFeatures });
      }, [step, serviceType, selectedTier, requirements, selectedTech, selectedFeatures]);

      useEffect(() => {
            persistState();
      }, [persistState]);

      // Fetch wallet balance (only when authenticated and on step 4)
      const { data: walletData } = useQuery({
            queryKey: ['wallet-balance'],
            queryFn: async () => {
                  const res = await walletApi.getWallet();
                  return (res as any)?.data || res;
            },
            enabled: isAuthenticated && step >= 3,
      });

      const walletBalance = walletData?.balance ?? 0;
      const fee = selectedTier ? SUBMISSION_FEE[selectedTier] || 0 : 0;
      const hasEnoughBalance = walletBalance >= fee;

      const updateField = (key: string, value: any) => {
            setRequirements(prev => ({ ...prev, [key]: value }));
      };

      const handleNext = () => {
            if (!isAuthenticated) {
                  toast.error(t(locale,
                        'Vui lòng đăng nhập để tiếp tục.',
                        'Please login to continue.'
                  ));
                  router.push(`/${locale}/login`);
                  return;
            }
            setStep((s: number) => s + 1);
      };

      const submitMutation = useMutation({
            mutationFn: () => serviceProjectsApi.create({
                  serviceType: serviceType!,
                  tierLabel: selectedTier || undefined,
                  requirements: {
                        ...requirements,
                        techStack: selectedTech,
                        features: selectedFeatures,
                  },
            }),
            onSuccess: () => {
                  clearDraft();
                  toast.success(t(locale,
                        'Đã gửi yêu cầu! Admin sẽ xem xét và gửi báo giá.',
                        'Request submitted! Admin will review and send a quote.'
                  ));
                  router.push(`/${locale}/service-projects`);
            },
            onError: (err: any) => toast.error(err?.response?.data?.message || t(locale, 'Gửi thất bại. Vui lòng thử lại.', 'Submission failed. Please try again.')),
      });

      const canProceed = () => {
            if (step === 1) return !!serviceType && !!selectedTier;
            if (step === 2) {
                  if (serviceType === 'CODE_FIX') return requirements.problemDescription && requirements.expectedOutcome;
                  if (serviceType === 'WEB_DEV') return requirements.purpose && requirements.numberOfPages && requirements.domainHosting;
                  if (serviceType === 'MOBILE_APP') return requirements.platform && requirements.appType && requirements.coreFeatures;
            }
            if (step === 3) return true;
            if (step === 4) return termsAccepted && hasEnoughBalance;
            return false;
      };

      const info = serviceType ? SERVICE_INFO[serviceType] : null;

      return (
            <div className="max-w-2xl mx-auto space-y-6">
                  {/* Header */}
                  <div>
                        <h2 className="text-xl font-bold">
                              {t(locale, 'Đặt dịch vụ mới', 'Order New Service')}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                              {t(locale, 'Điền thông tin yêu cầu để nhận báo giá trong 24h', 'Fill in your requirements to receive a quote within 24h')}
                        </p>
                  </div>

                  {/* Step Indicator */}
                  <div className="flex items-center justify-between">
                        {[
                              t(locale, 'Chọn dịch vụ', 'Choose Service'),
                              t(locale, 'Yêu cầu', 'Requirements'),
                              t(locale, 'Xem lại', 'Review'),
                              t(locale, 'Xác nhận', 'Confirm'),
                        ].map((label, i) => (
                              <div key={label} className="flex items-center flex-1">
                                    <div className="flex flex-col items-center">
                                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 ${i + 1 < step ? 'bg-green-500 border-green-500 text-white' :
                                                i + 1 === step ? 'bg-blue-500 border-blue-500 text-white' :
                                                      'bg-muted border-muted-foreground/20 text-muted-foreground'
                                                }`}>
                                                {i + 1 < step ? <Check className="h-4 w-4" /> : i + 1}
                                          </div>
                                          <span className="text-xs mt-1">{label}</span>
                                    </div>
                                    {i < 3 && <div className={`flex-1 h-0.5 mx-2 mt-[-20px] ${i + 1 < step ? 'bg-green-500' : 'bg-muted'}`} />}
                              </div>
                        ))}
                  </div>

                  {/* Step 1: Choose Service */}
                  {step === 1 && (
                        <div className="space-y-4">
                              <p className="text-sm text-muted-foreground">
                                    {t(locale, 'Chọn loại dịch vụ bạn cần:', 'Choose the service you need:')}
                              </p>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {(Object.entries(SERVICE_INFO) as [string, typeof SERVICE_INFO.CODE_FIX][]).map(([key, svc]) => {
                                          const Icon = svc.icon;
                                          const selected = serviceType === key;
                                          return (
                                                <Card
                                                      key={key}
                                                      className={`cursor-pointer transition-all ${selected ? `${svc.color} ring-2 ring-offset-2` : 'hover:shadow-md'}`}
                                                      onClick={() => setServiceType(key as ServiceType)}
                                                >
                                                      <CardContent className="p-5 text-center space-y-3">
                                                            <div className={`w-14 h-14 rounded-xl ${svc.bg} flex items-center justify-center mx-auto`}>
                                                                  <Icon className={`h-7 w-7 ${svc.iconColor}`} />
                                                            </div>
                                                            <div>
                                                                  <p className="font-semibold">{locale === 'vi' ? svc.titleVi : svc.titleEn}</p>
                                                                  <p className="text-xs text-muted-foreground mt-1">{locale === 'vi' ? svc.descVi : svc.descEn}</p>
                                                            </div>
                                                            {selected && <Check className="h-5 w-5 text-green-500 mx-auto" />}
                                                      </CardContent>
                                                </Card>
                                          );
                                    })}
                              </div>

                              <Card className="bg-muted/50">
                                    <CardContent className="p-4">
                                          <p className="text-sm font-medium mb-2">
                                                {t(locale, 'Chọn gói dịch vụ:', 'Choose a pricing tier:')}
                                          </p>
                                          <div className="grid grid-cols-3 gap-3 text-center text-sm">
                                                {[
                                                      { key: 'Basic', priceVi: '< 5 triệu', priceEn: '< $200', feeVi: 'Phí: 50.000đ', feeEn: 'Fee: 50,000đ' },
                                                      { key: 'Standard', priceVi: '5-30 triệu', priceEn: '$200-$1,200', feeVi: 'Phí: 100.000đ', feeEn: 'Fee: 100,000đ' },
                                                      { key: 'Premium', priceVi: '> 30 triệu', priceEn: '> $1,200', feeVi: 'Phí: 200.000đ', feeEn: 'Fee: 200,000đ' },
                                                ].map(tier => (
                                                      <div
                                                            key={tier.key}
                                                            onClick={() => setSelectedTier(tier.key)}
                                                            className={`p-3 rounded cursor-pointer transition-all border-2 ${selectedTier === tier.key
                                                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 ring-1 ring-blue-500/30'
                                                                  : 'border-transparent bg-background hover:border-muted-foreground/20'
                                                                  }`}
                                                      >
                                                            <p className="font-semibold">{tier.key}</p>
                                                            <p className="text-muted-foreground text-xs">
                                                                  {locale === 'vi' ? tier.priceVi : tier.priceEn}
                                                            </p>
                                                            <p className="text-xs text-blue-600 font-medium mt-1">
                                                                  {locale === 'vi' ? tier.feeVi : tier.feeEn}
                                                            </p>
                                                            {selectedTier === tier.key && <Check className="h-4 w-4 text-blue-500 mx-auto mt-1" />}
                                                      </div>
                                                ))}
                                          </div>
                                          <p className="text-xs text-muted-foreground mt-2 flex items-start gap-1">
                                                <AlertCircle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                                                {t(locale,
                                                      'Phí gửi yêu cầu sẽ được trừ vào ví khi bạn xác nhận. Không hoàn lại.',
                                                      'Submission fee will be deducted from your wallet upon confirmation. Non-refundable.'
                                                )}
                                          </p>
                                    </CardContent>
                              </Card>
                        </div>
                  )}

                  {/* Step 2: Requirements */}
                  {step === 2 && serviceType && (
                        <Card>
                              <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                          {info && <info.icon className={`h-5 w-5 ${info.iconColor}`} />}
                                          {info && (locale === 'vi' ? info.titleVi : info.titleEn)} - {t(locale, 'Yêu cầu chi tiết', 'Detailed Requirements')}
                                    </CardTitle>
                                    <CardDescription>
                                          {t(locale, 'Vui lòng cung cấp đầy đủ thông tin để nhận báo giá chính xác', 'Please provide complete information for an accurate quote')}
                                    </CardDescription>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                    {/* CODE_FIX Fields */}
                                    {serviceType === 'CODE_FIX' && (
                                          <>
                                                <div>
                                                      <Label>Link Repository *</Label>
                                                      <Input value={requirements.repositoryUrl || ''} onChange={(e) => updateField('repositoryUrl', e.target.value)} placeholder="https://github.com/your/repo" />
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Branch (mặc định: main)', 'Branch (default: main)')}</Label>
                                                      <Input value={requirements.branch || ''} onChange={(e) => updateField('branch', e.target.value)} placeholder="main" />
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Mô tả vấn đề *', 'Problem Description *')}</Label>
                                                      <Textarea value={requirements.problemDescription || ''} onChange={(e) => updateField('problemDescription', e.target.value)} placeholder={t(locale, 'Mô tả chi tiết lỗi hoặc yêu cầu...', 'Describe the bug or requirement in detail...')} rows={4} />
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Kết quả mong muốn *', 'Expected Outcome *')}</Label>
                                                      <Textarea value={requirements.expectedOutcome || ''} onChange={(e) => updateField('expectedOutcome', e.target.value)} placeholder={t(locale, 'Sau khi sửa xong, kết quả phải như thế nào?', 'What should the result look like after the fix?')} rows={3} />
                                                </div>
                                                <div>
                                                      <Label>Tech Stack</Label>
                                                      <div className="flex flex-wrap gap-2 mt-2">
                                                            {TECH_STACK_OPTIONS.map(tech => (
                                                                  <Badge key={tech} variant={selectedTech.includes(tech) ? 'default' : 'outline'} className="cursor-pointer"
                                                                        onClick={() => setSelectedTech(prev => prev.includes(tech) ? prev.filter(t => t !== tech) : [...prev, tech])}>
                                                                        {tech}
                                                                  </Badge>
                                                            ))}
                                                      </div>
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Độ ưu tiên', 'Priority')}</Label>
                                                      <Select value={requirements.priority || ''} onValueChange={(v) => updateField('priority', v)}>
                                                            <SelectTrigger><SelectValue placeholder={t(locale, 'Chọn', 'Select')} /></SelectTrigger>
                                                            <SelectContent>
                                                                  <SelectItem value="normal">{t(locale, 'Bình thường', 'Normal')}</SelectItem>
                                                                  <SelectItem value="urgent">{t(locale, 'Gấp (+50% giá)', 'Urgent (+50% price)')}</SelectItem>
                                                            </SelectContent>
                                                      </Select>
                                                </div>
                                                <div>
                                                      <Label>Deadline</Label>
                                                      <Input type="date" value={requirements.deadline || ''} onChange={(e) => updateField('deadline', e.target.value)} />
                                                </div>
                                          </>
                                    )}

                                    {/* WEB_DEV Fields */}
                                    {serviceType === 'WEB_DEV' && (
                                          <>
                                                <div>
                                                      <Label>{t(locale, 'Mục đích website *', 'Website Purpose *')}</Label>
                                                      <Select value={requirements.purpose || ''} onValueChange={(v) => updateField('purpose', v)}>
                                                            <SelectTrigger><SelectValue placeholder={t(locale, 'Chọn loại website', 'Choose website type')} /></SelectTrigger>
                                                            <SelectContent>
                                                                  <SelectItem value="landing_page">Landing Page</SelectItem>
                                                                  <SelectItem value="ecommerce">{t(locale, 'E-commerce / Bán hàng', 'E-commerce / Online Store')}</SelectItem>
                                                                  <SelectItem value="portfolio">{t(locale, 'Portfolio / Giới thiệu', 'Portfolio / Showcase')}</SelectItem>
                                                                  <SelectItem value="blog">{t(locale, 'Blog / Tin tức', 'Blog / News')}</SelectItem>
                                                                  <SelectItem value="saas">SaaS Application</SelectItem>
                                                                  <SelectItem value="custom">{t(locale, 'Khác', 'Other')}</SelectItem>
                                                            </SelectContent>
                                                      </Select>
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Số lượng trang *', 'Number of Pages *')}</Label>
                                                      <Input type="number" value={requirements.numberOfPages || ''} onChange={(e) => updateField('numberOfPages', e.target.value)} placeholder="5" />
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Tính năng cần có', 'Required Features')}</Label>
                                                      <div className="flex flex-wrap gap-2 mt-2">
                                                            {WEB_FEATURES.map(feat => (
                                                                  <Badge key={feat} variant={selectedFeatures.includes(feat) ? 'default' : 'outline'} className="cursor-pointer"
                                                                        onClick={() => setSelectedFeatures(prev => prev.includes(feat) ? prev.filter(f => f !== feat) : [...prev, feat])}>
                                                                        {feat}
                                                                  </Badge>
                                                            ))}
                                                      </div>
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Website tham khảo', 'Reference Websites')}</Label>
                                                      <Textarea value={requirements.designReference || ''} onChange={(e) => updateField('designReference', e.target.value)} placeholder={t(locale, 'https://example.com (mỗi dòng 1 link)', 'https://example.com (one link per line)')} rows={2} />
                                                </div>
                                                <div className="flex items-center gap-2">
                                                      <Checkbox checked={requirements.contentReady || false} onCheckedChange={(v) => updateField('contentReady', v)} />
                                                      <Label>{t(locale, 'Tôi đã có sẵn nội dung (text, hình ảnh...)', 'I already have content ready (text, images...)')}</Label>
                                                </div>
                                                <div>
                                                      <Label>Domain / Hosting *</Label>
                                                      <Select value={requirements.domainHosting || ''} onValueChange={(v) => updateField('domainHosting', v)}>
                                                            <SelectTrigger><SelectValue placeholder={t(locale, 'Chọn', 'Select')} /></SelectTrigger>
                                                            <SelectContent>
                                                                  <SelectItem value="have">{t(locale, 'Đã có sẵn', 'Already have')}</SelectItem>
                                                                  <SelectItem value="need_buy">{t(locale, 'Cần mua', 'Need to buy')}</SelectItem>
                                                                  <SelectItem value="need_help">{t(locale, 'Cần tư vấn', 'Need consultation')}</SelectItem>
                                                            </SelectContent>
                                                      </Select>
                                                </div>
                                                <div>
                                                      <Label>Deadline</Label>
                                                      <Input type="date" value={requirements.deadline || ''} onChange={(e) => updateField('deadline', e.target.value)} />
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Ghi chú thêm', 'Additional Notes')}</Label>
                                                      <Textarea value={requirements.additionalNotes || ''} onChange={(e) => updateField('additionalNotes', e.target.value)} placeholder={t(locale, 'Bất kỳ yêu cầu nào khác...', 'Any other requirements...')} rows={3} />
                                                </div>
                                          </>
                                    )}

                                    {/* MOBILE_APP Fields */}
                                    {serviceType === 'MOBILE_APP' && (
                                          <>
                                                <div>
                                                      <Label>{t(locale, 'Nền tảng *', 'Platform *')}</Label>
                                                      <Select value={requirements.platform || ''} onValueChange={(v) => updateField('platform', v)}>
                                                            <SelectTrigger><SelectValue placeholder={t(locale, 'Chọn nền tảng', 'Choose platform')} /></SelectTrigger>
                                                            <SelectContent>
                                                                  <SelectItem value="ios">iOS</SelectItem>
                                                                  <SelectItem value="android">Android</SelectItem>
                                                                  <SelectItem value="both">{t(locale, 'Cả hai (iOS + Android)', 'Both (iOS + Android)')}</SelectItem>
                                                            </SelectContent>
                                                      </Select>
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Loại ứng dụng *', 'App Type *')}</Label>
                                                      <Select value={requirements.appType || ''} onValueChange={(v) => updateField('appType', v)}>
                                                            <SelectTrigger><SelectValue placeholder={t(locale, 'Chọn loại', 'Choose type')} /></SelectTrigger>
                                                            <SelectContent>
                                                                  <SelectItem value="ecommerce">{t(locale, 'E-commerce / Bán hàng', 'E-commerce / Online Store')}</SelectItem>
                                                                  <SelectItem value="social">{t(locale, 'Mạng xã hội', 'Social Network')}</SelectItem>
                                                                  <SelectItem value="utility">{t(locale, 'Tiện ích', 'Utility')}</SelectItem>
                                                                  <SelectItem value="game">Game</SelectItem>
                                                                  <SelectItem value="education">{t(locale, 'Giáo dục', 'Education')}</SelectItem>
                                                                  <SelectItem value="custom">{t(locale, 'Khác', 'Other')}</SelectItem>
                                                            </SelectContent>
                                                      </Select>
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'Tính năng chính *', 'Core Features *')}</Label>
                                                      <Textarea value={requirements.coreFeatures || ''} onChange={(e) => updateField('coreFeatures', e.target.value)} placeholder={t(locale, 'Liệt kê các tính năng chính app cần có...', 'List the core features your app needs...')} rows={4} />
                                                </div>
                                                <div>
                                                      <Label>{t(locale, 'App tham khảo', 'Reference Apps')}</Label>
                                                      <Textarea value={requirements.designReference || ''} onChange={(e) => updateField('designReference', e.target.value)} placeholder={t(locale, 'Tên app hoặc link tham khảo', 'App name or reference link')} rows={2} />
                                                </div>
                                                <div className="flex items-center gap-2">
                                                      <Checkbox checked={requirements.backendNeeded || false} onCheckedChange={(v) => updateField('backendNeeded', v)} />
                                                      <Label>{t(locale, 'Cần làm backend luôn', 'Backend development needed')}</Label>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                      <Checkbox checked={requirements.pushNotifications || false} onCheckedChange={(v) => updateField('pushNotifications', v)} />
                                                      <Label>{t(locale, 'Cần push notifications', 'Push notifications needed')}</Label>
                                                </div>
                                                <div>
                                                      <Label>Deadline</Label>
                                                      <Input type="date" value={requirements.deadline || ''} onChange={(e) => updateField('deadline', e.target.value)} />
                                                </div>
                                          </>
                                    )}
                              </CardContent>
                        </Card>
                  )}

                  {/* Step 3: Review */}
                  {step === 3 && (
                        <Card>
                              <CardHeader>
                                    <CardTitle>{t(locale, 'Xem lại yêu cầu', 'Review Your Request')}</CardTitle>
                                    <CardDescription>{t(locale, 'Kiểm tra lại thông tin trước khi gửi', 'Check your information before submitting')}</CardDescription>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                    {info && (
                                          <div className={`flex items-center gap-3 p-3 rounded-lg ${info.bg}`}>
                                                <info.icon className={`h-5 w-5 ${info.iconColor}`} />
                                                <div>
                                                      <p className="font-medium">{locale === 'vi' ? info.titleVi : info.titleEn}</p>
                                                      <p className="text-sm text-muted-foreground">{locale === 'vi' ? info.descVi : info.descEn}</p>
                                                </div>
                                          </div>
                                    )}
                                    {selectedTier && (
                                          <div className="flex justify-between items-center p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                                                <span className="text-sm font-medium">{t(locale, 'Gói dịch vụ:', 'Service Tier:')}</span>
                                                <Badge>{selectedTier} — {t(locale, 'Phí:', 'Fee:')} {formatVND(fee)}</Badge>
                                          </div>
                                    )}
                                    <Separator />
                                    <div className="space-y-2">
                                          {Object.entries(requirements).filter(([, v]) => v !== '' && v !== undefined && v !== null).map(([key, value]) => (
                                                <div key={key} className="flex justify-between gap-4 py-1">
                                                      <span className="text-sm text-muted-foreground">{getFieldLabel(locale, key)}:</span>
                                                      <span className="text-sm font-medium text-right max-w-[60%] break-words">
                                                            {getValueLabel(locale, key, value)}
                                                      </span>
                                                </div>
                                          ))}
                                          {selectedTech.length > 0 && (
                                                <div className="flex justify-between gap-4 py-1">
                                                      <span className="text-sm text-muted-foreground">Tech Stack:</span>
                                                      <div className="flex flex-wrap gap-1 justify-end max-w-[60%]">
                                                            {selectedTech.map(t => <Badge key={t} variant="outline" className="text-xs">{t}</Badge>)}
                                                      </div>
                                                </div>
                                          )}
                                          {selectedFeatures.length > 0 && (
                                                <div className="flex justify-between gap-4 py-1">
                                                      <span className="text-sm text-muted-foreground">{t(locale, 'Tính năng:', 'Features:')}</span>
                                                      <div className="flex flex-wrap gap-1 justify-end max-w-[60%]">
                                                            {selectedFeatures.map(f => <Badge key={f} variant="outline" className="text-xs">{f}</Badge>)}
                                                      </div>
                                                </div>
                                          )}
                                    </div>
                              </CardContent>
                        </Card>
                  )}

                  {/* Step 4: Terms & Payment Confirm */}
                  {step === 4 && (
                        <Card>
                              <CardHeader>
                                    <CardTitle>{t(locale, 'Điều khoản & Thanh toán', 'Terms & Payment')}</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                    <div className="p-4 bg-muted rounded-lg text-sm space-y-2">
                                          {locale === 'vi' ? (
                                                <>
                                                      <p>1. Admin sẽ xem xét yêu cầu và gửi báo giá trong vòng <strong>24 giờ</strong>.</p>
                                                      <p>2. Thanh toán theo tier: Basic (100% trước), Standard (cọc 30%), Premium (cọc 20%).</p>
                                                      <p>3. Bạn được <strong>3 lần chỉnh sửa miễn phí</strong>. Lần thứ 4 trở đi sẽ tính thêm phí.</p>
                                                      <p>4. Chỉnh sửa chỉ áp dụng cho thay đổi nhỏ. Thay đổi lớn cần báo giá mới.</p>
                                                      <p>5. Nếu bạn không phản hồi trong <strong>14 ngày</strong>, dự án có thể bị huỷ mà không hoàn cọc.</p>
                                                      <p>6. Mọi trao đổi nên qua chat trong hệ thống để lưu lại làm bằng chứng.</p>
                                                </>
                                          ) : (
                                                <>
                                                      <p>1. Admin will review your request and send a quote within <strong>24 hours</strong>.</p>
                                                      <p>2. Payment by tier: Basic (100% upfront), Standard (30% deposit), Premium (20% deposit).</p>
                                                      <p>3. You get <strong>3 free revisions</strong>. Additional revisions will be charged.</p>
                                                      <p>4. Revisions apply to minor changes only. Major changes require a new quote.</p>
                                                      <p>5. If you don&apos;t respond within <strong>14 days</strong>, the project may be cancelled without refund.</p>
                                                      <p>6. All communication should go through the in-app chat for record keeping.</p>
                                                </>
                                          )}
                                    </div>

                                    {/* Fee & Wallet Balance */}
                                    <div className="p-4 rounded-lg border-2 border-primary/20 bg-primary/5 space-y-3">
                                          <div className="flex items-center gap-2 text-sm font-medium">
                                                <Wallet className="h-4 w-4" />
                                                {t(locale, 'Thanh toán phí gửi yêu cầu', 'Submission Fee Payment')}
                                          </div>
                                          <div className="space-y-1 text-sm">
                                                <div className="flex justify-between">
                                                      <span className="text-muted-foreground">{t(locale, 'Phí gửi yêu cầu:', 'Submission fee:')}</span>
                                                      <span className="font-semibold text-red-600">{formatVND(fee)}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                      <span className="text-muted-foreground">{t(locale, 'Số dư ví:', 'Wallet balance:')}</span>
                                                      <span className="font-semibold">{formatVND(walletBalance)}</span>
                                                </div>
                                                <Separator />
                                                <div className="flex justify-between">
                                                      <span className="text-muted-foreground">{t(locale, 'Còn lại sau khi trừ:', 'Remaining after deduction:')}</span>
                                                      <span className={`font-semibold ${hasEnoughBalance ? 'text-green-600' : 'text-red-600'}`}>
                                                            {hasEnoughBalance ? formatVND(walletBalance - fee) : t(locale, 'Không đủ', 'Insufficient')}
                                                      </span>
                                                </div>
                                          </div>
                                          {!hasEnoughBalance && (
                                                <div className="flex items-center gap-2 p-2 rounded bg-red-50 dark:bg-red-950/30 text-red-600 text-sm">
                                                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                                                      <span>
                                                            {t(locale,
                                                                  `Số dư không đủ. Bạn cần nạp thêm ${formatVND(fee - walletBalance)}.`,
                                                                  `Insufficient balance. You need to deposit ${formatVND(fee - walletBalance)} more.`
                                                            )}
                                                      </span>
                                                      <Link href={`/${locale}/wallet`} className="ml-auto">
                                                            <Button size="sm" variant="outline">{t(locale, 'Nạp ví', 'Top Up')}</Button>
                                                      </Link>
                                                </div>
                                          )}
                                    </div>

                                    <div className="flex items-start gap-3">
                                          <Checkbox id="terms" checked={termsAccepted} onCheckedChange={(v) => setTermsAccepted(v === true)} />
                                          <Label htmlFor="terms" className="text-sm cursor-pointer">
                                                {t(locale,
                                                      `Tôi đồng ý với điều khoản trên và chấp nhận thanh toán ${formatVND(fee)} phí gửi yêu cầu. Phí này không hoàn lại.`,
                                                      `I agree to the terms above and accept the ${formatVND(fee)} submission fee. This fee is non-refundable.`
                                                )}
                                          </Label>
                                    </div>
                              </CardContent>
                        </Card>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between">
                        <Button variant="outline" onClick={() => setStep((s: number) => Math.max(1, s - 1))} disabled={step === 1}>
                              <ArrowLeft className="h-4 w-4 mr-2" /> {t(locale, 'Quay lại', 'Back')}
                        </Button>

                        {step < totalSteps ? (
                              <Button onClick={handleNext} disabled={!canProceed()}>
                                    {t(locale, 'Tiếp theo', 'Next')} <ArrowRight className="h-4 w-4 ml-2" />
                              </Button>
                        ) : (
                              <Button onClick={() => submitMutation.mutate()} disabled={!termsAccepted || !hasEnoughBalance || submitMutation.isPending}>
                                    {submitMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
                                    {t(locale, `Xác nhận & Thanh toán ${formatVND(fee)}`, `Confirm & Pay ${formatVND(fee)}`)}
                              </Button>
                        )}
                  </div>
            </div>
      );
}
