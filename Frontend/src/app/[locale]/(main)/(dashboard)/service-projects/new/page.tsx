'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useMutation } from '@tanstack/react-query';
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
    Loader2, AlertCircle
} from 'lucide-react';
import { serviceProjectsApi } from '@/lib/api/service-projects.api';

type ServiceType = 'CODE_FIX' | 'WEB_DEV' | 'MOBILE_APP' | null;

const FIELD_LABELS: Record<string, string> = {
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
};

const VALUE_LABELS: Record<string, Record<string, string>> = {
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
    appType: {
        native: 'Native',
        hybrid: 'Hybrid',
        pwa: 'PWA',
    },
};

function getFieldLabel(key: string): string {
    return FIELD_LABELS[key] || key.replace(/([A-Z])/g, ' $1').trim();
}

function getValueLabel(key: string, value: any): string {
    if (typeof value === 'boolean') return value ? 'Có' : 'Không';
    const strVal = String(value);
    if (VALUE_LABELS[key]?.[strVal]) return VALUE_LABELS[key][strVal];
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
        title: 'Fix Code / AI',
        titleVi: 'Sửa Code / AI',
        desc: 'Sửa lỗi, tối ưu code, thêm tính năng',
        color: 'border-purple-300 dark:border-purple-700',
        bg: 'bg-purple-50 dark:bg-purple-950/30',
        iconColor: 'text-purple-600',
    },
    WEB_DEV: {
        icon: Globe,
        title: 'Web Development',
        titleVi: 'Làm Website',
        desc: 'Thiết kế và phát triển website chuyên nghiệp',
        color: 'border-blue-300 dark:border-blue-700',
        bg: 'bg-blue-50 dark:bg-blue-950/30',
        iconColor: 'text-blue-600',
    },
    MOBILE_APP: {
        icon: Smartphone,
        title: 'Mobile App',
        titleVi: 'Làm App Mobile',
        desc: 'Phát triển ứng dụng iOS / Android',
        color: 'border-green-300 dark:border-green-700',
        bg: 'bg-green-50 dark:bg-green-950/30',
        iconColor: 'text-green-600',
    },
};

export default function NewServiceProjectPage() {
    const router = useRouter();
    const locale = useLocale();
    const searchParams = useSearchParams();
    const typeFromUrl = searchParams.get('type') as ServiceType;

    const [step, setStep] = useState(typeFromUrl && SERVICE_INFO[typeFromUrl] ? 2 : 1);
    const [serviceType, setServiceType] = useState<ServiceType>(typeFromUrl && SERVICE_INFO[typeFromUrl] ? typeFromUrl : null);
    const [requirements, setRequirements] = useState<Record<string, any>>({});
    const [selectedTech, setSelectedTech] = useState<string[]>([]);
    const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
    const [termsAccepted, setTermsAccepted] = useState(false);

    const totalSteps = 4;

    const updateField = (key: string, value: any) => {
        setRequirements(prev => ({ ...prev, [key]: value }));
    };

    const submitMutation = useMutation({
        mutationFn: () => serviceProjectsApi.create({
            serviceType: serviceType!,
            requirements: {
                ...requirements,
                techStack: selectedTech,
                features: selectedFeatures,
            },
        }),
        onSuccess: () => {
            toast.success('Đã gửi yêu cầu! Admin sẽ xem xét và gửi báo giá.');
            router.push(`/${locale}/service-projects`);
        },
        onError: (err: any) => toast.error(err?.response?.data?.message || 'Gửi thất bại. Vui lòng thử lại.'),
    });

    const canProceed = () => {
        if (step === 1) return !!serviceType;
        if (step === 2) {
            if (serviceType === 'CODE_FIX') return requirements.problemDescription && requirements.expectedOutcome;
            if (serviceType === 'WEB_DEV') return requirements.purpose && requirements.numberOfPages && requirements.domainHosting;
            if (serviceType === 'MOBILE_APP') return requirements.platform && requirements.appType && requirements.coreFeatures;
        }
        if (step === 3) return true;
        if (step === 4) return termsAccepted;
        return false;
    };

    const info = serviceType ? SERVICE_INFO[serviceType] : null;

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" onClick={() => router.push(`/${locale}/service-projects`)}>
                    <ArrowLeft className="h-4 w-4 mr-1" /> Quay lại
                </Button>
                <div>
                    <h1 className="text-xl font-bold">Đặt dịch vụ mới</h1>
                    <p className="text-sm text-muted-foreground">Điền thông tin yêu cầu để nhận báo giá trong 24h</p>
                </div>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center justify-between">
                {['Chọn dịch vụ', 'Yêu cầu', 'Xem lại', 'Xác nhận'].map((label, i) => (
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

            {/* Step 1: Chọn dịch vụ */}
            {step === 1 && (
                <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">Chọn loại dịch vụ bạn cần:</p>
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
                                            <p className="font-semibold">{svc.titleVi}</p>
                                            <p className="text-xs text-muted-foreground mt-1">{svc.desc}</p>
                                        </div>
                                        {selected && <Check className="h-5 w-5 text-green-500 mx-auto" />}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    <Card className="bg-muted/50">
                        <CardContent className="p-4">
                            <p className="text-sm font-medium mb-2">Bảng giá tham khảo:</p>
                            <div className="grid grid-cols-3 gap-3 text-center text-sm">
                                <div className="p-2 rounded bg-background">
                                    <p className="font-semibold">Basic</p>
                                    <p className="text-muted-foreground text-xs">&lt; 5 triệu</p>
                                    <p className="text-xs text-blue-600">100% trước</p>
                                </div>
                                <div className="p-2 rounded bg-background">
                                    <p className="font-semibold">Standard</p>
                                    <p className="text-muted-foreground text-xs">5-30 triệu</p>
                                    <p className="text-xs text-blue-600">Cọc 30%</p>
                                </div>
                                <div className="p-2 rounded bg-background">
                                    <p className="font-semibold">Premium</p>
                                    <p className="text-muted-foreground text-xs">&gt; 30 triệu</p>
                                    <p className="text-xs text-blue-600">Cọc 20%</p>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2 flex items-start gap-1">
                                <AlertCircle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                                Giá cuối cùng sẽ do admin xác nhận sau khi xem xét yêu cầu của bạn.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Step 2: Yêu cầu chi tiết */}
            {step === 2 && serviceType && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            {info && <info.icon className={`h-5 w-5 ${info.iconColor}`} />}
                            {info?.titleVi} - Yêu cầu chi tiết
                        </CardTitle>
                        <CardDescription>Vui lòng cung cấp đầy đủ thông tin để nhận báo giá chính xác</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {serviceType === 'CODE_FIX' && (
                            <>
                                <div>
                                    <Label>Link Repository *</Label>
                                    <Input value={requirements.repositoryUrl || ''} onChange={(e) => updateField('repositoryUrl', e.target.value)} placeholder="https://github.com/your/repo" />
                                </div>
                                <div>
                                    <Label>Branch (mặc định: main)</Label>
                                    <Input value={requirements.branch || ''} onChange={(e) => updateField('branch', e.target.value)} placeholder="main" />
                                </div>
                                <div>
                                    <Label>Mô tả vấn đề *</Label>
                                    <Textarea value={requirements.problemDescription || ''} onChange={(e) => updateField('problemDescription', e.target.value)} placeholder="Mô tả chi tiết lỗi hoặc yêu cầu..." rows={4} />
                                </div>
                                <div>
                                    <Label>Kết quả mong muốn *</Label>
                                    <Textarea value={requirements.expectedOutcome || ''} onChange={(e) => updateField('expectedOutcome', e.target.value)} placeholder="Sau khi sửa xong, kết quả phải như thế nào?" rows={3} />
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
                                    <Label>Độ ưu tiên</Label>
                                    <Select value={requirements.priority || ''} onValueChange={(v) => updateField('priority', v)}>
                                        <SelectTrigger><SelectValue placeholder="Chọn" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="normal">Bình thường</SelectItem>
                                            <SelectItem value="urgent">Gấp (+50% giá)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Deadline</Label>
                                    <Input type="date" value={requirements.deadline || ''} onChange={(e) => updateField('deadline', e.target.value)} />
                                </div>
                            </>
                        )}

                        {serviceType === 'WEB_DEV' && (
                            <>
                                <div>
                                    <Label>Mục đích website *</Label>
                                    <Select value={requirements.purpose || ''} onValueChange={(v) => updateField('purpose', v)}>
                                        <SelectTrigger><SelectValue placeholder="Chọn loại website" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="landing_page">Landing Page</SelectItem>
                                            <SelectItem value="ecommerce">E-commerce / Bán hàng</SelectItem>
                                            <SelectItem value="portfolio">Portfolio / Giới thiệu</SelectItem>
                                            <SelectItem value="blog">Blog / Tin tức</SelectItem>
                                            <SelectItem value="saas">SaaS Application</SelectItem>
                                            <SelectItem value="custom">Khác</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Số lượng trang *</Label>
                                    <Input type="number" value={requirements.numberOfPages || ''} onChange={(e) => updateField('numberOfPages', e.target.value)} placeholder="5" />
                                </div>
                                <div>
                                    <Label>Tính năng cần có</Label>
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
                                    <Label>Website tham khảo</Label>
                                    <Textarea value={requirements.designReference || ''} onChange={(e) => updateField('designReference', e.target.value)} placeholder="https://example.com (mỗi dòng 1 link)" rows={2} />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Checkbox checked={requirements.contentReady || false} onCheckedChange={(v) => updateField('contentReady', v)} />
                                    <Label>Tôi đã có sẵn nội dung (text, hình ảnh...)</Label>
                                </div>
                                <div>
                                    <Label>Domain / Hosting</Label>
                                    <Select value={requirements.domainHosting || ''} onValueChange={(v) => updateField('domainHosting', v)}>
                                        <SelectTrigger><SelectValue placeholder="Chọn" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="have">Đã có sẵn</SelectItem>
                                            <SelectItem value="need_buy">Cần mua</SelectItem>
                                            <SelectItem value="need_help">Cần tư vấn</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Deadline</Label>
                                    <Input type="date" value={requirements.deadline || ''} onChange={(e) => updateField('deadline', e.target.value)} />
                                </div>
                                <div>
                                    <Label>Ghi chú thêm</Label>
                                    <Textarea value={requirements.additionalNotes || ''} onChange={(e) => updateField('additionalNotes', e.target.value)} placeholder="Bất kỳ yêu cầu nào khác..." rows={3} />
                                </div>
                            </>
                        )}

                        {serviceType === 'MOBILE_APP' && (
                            <>
                                <div>
                                    <Label>Nền tảng *</Label>
                                    <Select value={requirements.platform || ''} onValueChange={(v) => updateField('platform', v)}>
                                        <SelectTrigger><SelectValue placeholder="Chọn nền tảng" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ios">iOS</SelectItem>
                                            <SelectItem value="android">Android</SelectItem>
                                            <SelectItem value="both">Cả hai (iOS + Android)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Loại ứng dụng *</Label>
                                    <Select value={requirements.appType || ''} onValueChange={(v) => updateField('appType', v)}>
                                        <SelectTrigger><SelectValue placeholder="Chọn loại" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ecommerce">E-commerce / Bán hàng</SelectItem>
                                            <SelectItem value="social">Mạng xã hội</SelectItem>
                                            <SelectItem value="utility">Tiện ích</SelectItem>
                                            <SelectItem value="game">Game</SelectItem>
                                            <SelectItem value="education">Giáo dục</SelectItem>
                                            <SelectItem value="custom">Khác</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Tính năng chính *</Label>
                                    <Textarea value={requirements.coreFeatures || ''} onChange={(e) => updateField('coreFeatures', e.target.value)} placeholder="Liệt kê các tính năng chính app cần có..." rows={4} />
                                </div>
                                <div>
                                    <Label>App tham khảo</Label>
                                    <Textarea value={requirements.designReference || ''} onChange={(e) => updateField('designReference', e.target.value)} placeholder="Tên app hoặc link tham khảo" rows={2} />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Checkbox checked={requirements.backendNeeded || false} onCheckedChange={(v) => updateField('backendNeeded', v)} />
                                    <Label>Cần làm backend luôn</Label>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Checkbox checked={requirements.pushNotifications || false} onCheckedChange={(v) => updateField('pushNotifications', v)} />
                                    <Label>Cần push notifications</Label>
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

            {/* Step 3: Xem lại */}
            {step === 3 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Xem lại yêu cầu</CardTitle>
                        <CardDescription>Kiểm tra lại thông tin trước khi gửi</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {info && (
                            <div className={`flex items-center gap-3 p-3 rounded-lg ${info.bg}`}>
                                <info.icon className={`h-5 w-5 ${info.iconColor}`} />
                                <div>
                                    <p className="font-medium">{info.titleVi}</p>
                                    <p className="text-sm text-muted-foreground">{info.desc}</p>
                                </div>
                            </div>
                        )}
                        <Separator />
                        <div className="space-y-2">
                            {Object.entries(requirements).filter(([, v]) => v !== '' && v !== undefined && v !== null).map(([key, value]) => (
                                <div key={key} className="flex justify-between gap-4 py-1">
                                    <span className="text-sm text-muted-foreground">{getFieldLabel(key)}:</span>
                                    <span className="text-sm font-medium text-right max-w-[60%] break-words">
                                        {getValueLabel(key, value)}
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
                                    <span className="text-sm text-muted-foreground">Tính năng:</span>
                                    <div className="flex flex-wrap gap-1 justify-end max-w-[60%]">
                                        {selectedFeatures.map(f => <Badge key={f} variant="outline" className="text-xs">{f}</Badge>)}
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Step 4: Xác nhận điều khoản */}
            {step === 4 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Điều khoản dịch vụ</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 bg-muted rounded-lg text-sm space-y-2">
                            <p>1. Admin sẽ xem xét yêu cầu và gửi báo giá trong vòng <strong>24 giờ</strong>.</p>
                            <p>2. Thanh toán theo tier: Basic (100% trước), Standard (cọc 30%), Premium (cọc 20%).</p>
                            <p>3. Bạn được <strong>3 lần chỉnh sửa miễn phí</strong>. Lần thứ 4 trở đi sẽ tính thêm phí.</p>
                            <p>4. Chỉnh sửa chỉ áp dụng cho thay đổi nhỏ. Thay đổi lớn (thêm tính năng mới, đổi concept) cần báo giá mới.</p>
                            <p>5. Nếu bạn không phản hồi trong <strong>14 ngày</strong>, dự án có thể bị huỷ mà không hoàn cọc.</p>
                            <p>6. Mọi trao đổi nên qua chat trong hệ thống để lưu lại làm bằng chứng.</p>
                        </div>
                        <div className="flex items-start gap-3">
                            <Checkbox id="terms" checked={termsAccepted} onCheckedChange={(v) => setTermsAccepted(v === true)} />
                            <Label htmlFor="terms" className="text-sm cursor-pointer">
                                Tôi đã đọc và đồng ý với các điều khoản trên. Tôi hiểu về chính sách thanh toán và chỉnh sửa.
                            </Label>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Navigation */}
            <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Quay lại
                </Button>

                {step < totalSteps ? (
                    <Button onClick={() => setStep(s => s + 1)} disabled={!canProceed()}>
                        Tiếp theo <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                ) : (
                    <Button onClick={() => submitMutation.mutate()} disabled={!termsAccepted || submitMutation.isPending}>
                        {submitMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
                        Gửi yêu cầu
                    </Button>
                )}
            </div>
        </div>
    );
}
