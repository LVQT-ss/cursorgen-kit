'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin, Clock, MessageCircle, Send, Facebook, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function ContactPage() {
    const pathname = usePathname();
    const locale = pathname?.startsWith('/vi') ? 'vi' : 'en';
    const isVi = locale === 'vi';

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        category: '',
        message: '',
    });
    const [sending, setSending] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.message) {
            toast.error(isVi ? 'Vui lòng điền đầy đủ thông tin' : 'Please fill in all required fields');
            return;
        }
        setSending(true);
        // Simulate sending
        await new Promise(r => setTimeout(r, 1500));
        toast.success(isVi ? 'Tin nhắn đã được gửi! Chúng tôi sẽ phản hồi trong vòng 24h.' : 'Message sent! We\'ll respond within 24 hours.');
        setFormData({ name: '', email: '', subject: '', category: '', message: '' });
        setSending(false);
    };

    return (
        <div className="min-h-[calc(100vh-4rem)]">
            {/* Hero Section */}
            <section className="bg-gradient-to-b from-muted/60 to-background py-16 md:py-20">
                <div className="container text-center">
                    <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-4 mb-6">
                        <Mail className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
                        {isVi ? 'Liên Hệ Với Chúng Tôi' : 'Contact Us'}
                    </h1>
                    <p className="text-muted-foreground max-w-[600px] mx-auto text-lg">
                        {isVi
                            ? 'Đội ngũ hỗ trợ của chúng tôi luôn sẵn sàng giúp đỡ bạn. Liên hệ qua bất kỳ kênh nào bên dưới.'
                            : 'Our support team is always ready to help you. Reach out through any channel below.'}
                    </p>
                </div>
            </section>

            <div className="container py-12 md:py-16">
                <div className="grid gap-8 lg:grid-cols-3">
                    {/* Contact Info Cards */}
                    <div className="space-y-6">
                        {/* Email */}
                        <Card className="group hover:border-primary/50 transition-colors">
                            <CardContent className="flex items-start gap-4 p-6">
                                <div className="rounded-lg bg-blue-100 dark:bg-blue-950 p-3 group-hover:bg-blue-200 dark:group-hover:bg-blue-900 transition-colors">
                                    <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Email</h3>
                                    <a href="mailto:support@dailyacc247.com" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                                        support@dailyacc247.com
                                    </a>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {isVi ? 'Phản hồi trong 24h' : 'Response within 24h'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Phone / Zalo */}
                        <Card className="group hover:border-primary/50 transition-colors">
                            <CardContent className="flex items-start gap-4 p-6">
                                <div className="rounded-lg bg-green-100 dark:bg-green-950 p-3 group-hover:bg-green-200 dark:group-hover:bg-green-900 transition-colors">
                                    <Phone className="h-5 w-5 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Zalo / {isVi ? 'Điện thoại' : 'Phone'}</h3>
                                    <a href="tel:+84123456789" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                                        0123 456 789
                                    </a>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {isVi ? 'Hỗ trợ qua Zalo 24/7' : 'Zalo support 24/7'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Live Chat */}
                        <Card className="group hover:border-primary/50 transition-colors">
                            <CardContent className="flex items-start gap-4 p-6">
                                <div className="rounded-lg bg-purple-100 dark:bg-purple-950 p-3 group-hover:bg-purple-200 dark:group-hover:bg-purple-900 transition-colors">
                                    <MessageCircle className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Live Chat</h3>
                                    <p className="text-sm text-muted-foreground">
                                        {isVi ? 'Chat trực tiếp với nhân viên hỗ trợ' : 'Chat directly with support staff'}
                                    </p>
                                    <Link href={`/${locale}/support/chat`}>
                                        <Button size="sm" variant="outline" className="mt-2">
                                            <MessageCircle className="h-3 w-3 mr-1" />
                                            {isVi ? 'Bắt đầu chat' : 'Start Chat'}
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Business Hours */}
                        <Card className="group hover:border-primary/50 transition-colors">
                            <CardContent className="flex items-start gap-4 p-6">
                                <div className="rounded-lg bg-orange-100 dark:bg-orange-950 p-3 group-hover:bg-orange-200 dark:group-hover:bg-orange-900 transition-colors">
                                    <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">{isVi ? 'Giờ làm việc' : 'Business Hours'}</h3>
                                    <div className="text-sm text-muted-foreground space-y-1">
                                        <p>{isVi ? 'Hỗ trợ tự động: 24/7' : 'Automated support: 24/7'}</p>
                                        <p>{isVi ? 'Nhân viên: 8:00 - 23:00 (GMT+7)' : 'Staff: 8:00 AM - 11:00 PM (GMT+7)'}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Social Links */}
                        <Card>
                            <CardContent className="p-6">
                                <h3 className="font-semibold mb-3">{isVi ? 'Kết nối với chúng tôi' : 'Connect With Us'}</h3>
                                <div className="flex gap-3">
                                    <a href="#" className="rounded-lg bg-blue-600 p-2.5 text-white hover:bg-blue-700 transition-colors">
                                        <Facebook className="h-4 w-4" />
                                    </a>
                                    <a href="#" className="rounded-lg bg-[#5865F2] p-2.5 text-white hover:opacity-80 transition-opacity">
                                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z" /></svg>
                                    </a>
                                    <a href="#" className="rounded-lg bg-foreground p-2.5 text-background hover:opacity-80 transition-opacity">
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Contact Form */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Send className="h-5 w-5" />
                                    {isVi ? 'Gửi Yêu Cầu Hỗ Trợ' : 'Send a Support Request'}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">{isVi ? 'Họ và tên' : 'Full Name'} *</Label>
                                            <Input
                                                id="name"
                                                placeholder={isVi ? 'Nhập họ và tên...' : 'Enter your name...'}
                                                value={formData.name}
                                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email *</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder={isVi ? 'Nhập email...' : 'Enter your email...'}
                                                value={formData.email}
                                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label>{isVi ? 'Danh mục' : 'Category'}</Label>
                                            <Select value={formData.category} onValueChange={v => setFormData({ ...formData, category: v })}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder={isVi ? 'Chọn danh mục...' : 'Select category...'} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="account">{isVi ? 'Tài khoản game' : 'Game Account'}</SelectItem>
                                                    <SelectItem value="topup">{isVi ? 'Nạp tiền game' : 'Game Top-up'}</SelectItem>
                                                    <SelectItem value="skin">{isVi ? 'CS2 Skins' : 'CS2 Skins'}</SelectItem>
                                                    <SelectItem value="payment">{isVi ? 'Thanh toán / Ví' : 'Payment / Wallet'}</SelectItem>
                                                    <SelectItem value="order">{isVi ? 'Đơn hàng' : 'Order'}</SelectItem>
                                                    <SelectItem value="refund">{isVi ? 'Hoàn tiền' : 'Refund'}</SelectItem>
                                                    <SelectItem value="other">{isVi ? 'Khác' : 'Other'}</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="subject">{isVi ? 'Tiêu đề' : 'Subject'}</Label>
                                            <Input
                                                id="subject"
                                                placeholder={isVi ? 'Mô tả ngắn vấn đề...' : 'Brief description...'}
                                                value={formData.subject}
                                                onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="message">{isVi ? 'Nội dung' : 'Message'} *</Label>
                                        <Textarea
                                            id="message"
                                            rows={6}
                                            placeholder={isVi
                                                ? 'Mô tả chi tiết vấn đề bạn gặp phải. Nếu liên quan đến đơn hàng, vui lòng cung cấp mã đơn hàng...'
                                                : 'Describe your issue in detail. If order-related, please include your order number...'}
                                            value={formData.message}
                                            onChange={e => setFormData({ ...formData, message: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <p className="text-xs text-muted-foreground">
                                            {isVi
                                                ? '* Trường bắt buộc. Chúng tôi sẽ phản hồi trong vòng 24 giờ.'
                                                : '* Required fields. We\'ll respond within 24 hours.'}
                                        </p>
                                        <Button type="submit" disabled={sending} className="min-w-[140px]">
                                            {sending ? (
                                                <span className="flex items-center gap-2">
                                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                                                    {isVi ? 'Đang gửi...' : 'Sending...'}
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-2">
                                                    <Send className="h-4 w-4" />
                                                    {isVi ? 'Gửi tin nhắn' : 'Send Message'}
                                                </span>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        {/* Quick Help */}
                        <div className="mt-6 grid gap-4 sm:grid-cols-3">
                            <Link href={`/${locale}/faq`}>
                                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                                    <CardContent className="p-5 text-center">
                                        <span className="text-2xl mb-2 block">❓</span>
                                        <h4 className="font-medium text-sm">FAQs</h4>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {isVi ? 'Câu hỏi thường gặp' : 'Common questions'}
                                        </p>
                                    </CardContent>
                                </Card>
                            </Link>
                            <Link href={`/${locale}/terms`}>
                                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                                    <CardContent className="p-5 text-center">
                                        <span className="text-2xl mb-2 block">📜</span>
                                        <h4 className="font-medium text-sm">{isVi ? 'Điều khoản' : 'Terms'}</h4>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {isVi ? 'Điều khoản dịch vụ' : 'Terms of service'}
                                        </p>
                                    </CardContent>
                                </Card>
                            </Link>
                            <Link href={`/${locale}/privacy`}>
                                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                                    <CardContent className="p-5 text-center">
                                        <span className="text-2xl mb-2 block">🔒</span>
                                        <h4 className="font-medium text-sm">{isVi ? 'Bảo mật' : 'Privacy'}</h4>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {isVi ? 'Chính sách bảo mật' : 'Privacy policy'}
                                        </p>
                                    </CardContent>
                                </Card>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
