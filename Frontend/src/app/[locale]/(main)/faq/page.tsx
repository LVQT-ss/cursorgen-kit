'use client';

import { useState } from 'react';
import { HelpCircle, Search, ShieldCheck, CreditCard, Package, Truck, RefreshCw, UserCircle, MessageCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const faqCategories = [
    {
        id: 'general',
        icon: <HelpCircle className="h-5 w-5" />,
        labelVi: 'Tổng quan',
        labelEn: 'General',
        questions: [
            {
                qVi: 'DailyAcc247 là gì?',
                qEn: 'What is DailyAcc247?',
                aVi: 'DailyAcc247 là nền tảng mua bán tài khoản game, dịch vụ nạp tiền game, tài khoản AI/công cụ bản quyền, và giao dịch CS2 Skins. Chúng tôi cung cấp sản phẩm chất lượng cao với giá tốt nhất thị trường, giao hàng tự động 24/7.',
                aEn: 'DailyAcc247 is a marketplace for game accounts, game top-up services, AI/licensed tool accounts, and CS2 Skin trading. We offer high-quality products at the best market prices with automatic 24/7 delivery.',
            },
            {
                qVi: 'Tôi có cần đăng ký tài khoản không?',
                qEn: 'Do I need to register an account?',
                aVi: 'Có, bạn cần đăng ký tài khoản miễn phí để thực hiện mua hàng, theo dõi đơn hàng và nhận thông tin tài khoản đã mua. Quá trình đăng ký rất nhanh chóng, chỉ cần email và mật khẩu.',
                aEn: 'Yes, you need to register a free account to make purchases, track orders, and receive your purchased account credentials. Registration is quick — just email and password.',
            },
            {
                qVi: 'DailyAcc247 có uy tín không?',
                qEn: 'Is DailyAcc247 trustworthy?',
                aVi: 'DailyAcc247 đã phục vụ hàng nghìn khách hàng với tỷ lệ hài lòng trên 98%. Tất cả giao dịch được bảo mật, hỗ trợ hoàn tiền khi có vấn đề, và đội ngũ CSKH hỗ trợ 24/7.',
                aEn: 'DailyAcc247 has served thousands of customers with a satisfaction rate above 98%. All transactions are secured, refund support is available, and our CS team provides 24/7 assistance.',
            },
        ],
    },
    {
        id: 'account',
        icon: <UserCircle className="h-5 w-5" />,
        labelVi: 'Tài khoản',
        labelEn: 'Account',
        questions: [
            {
                qVi: 'Làm sao để thay đổi mật khẩu?',
                qEn: 'How do I change my password?',
                aVi: 'Bạn có thể thay đổi mật khẩu trong phần Cài đặt tài khoản → Bảo mật → Đổi mật khẩu. Nhập mật khẩu cũ và mật khẩu mới để hoàn tất.',
                aEn: 'You can change your password in Account Settings → Security → Change Password. Enter your old password and new password to complete the process.',
            },
            {
                qVi: 'Tôi quên mật khẩu, phải làm sao?',
                qEn: 'I forgot my password, what should I do?',
                aVi: 'Tại trang đăng nhập, nhấn "Quên mật khẩu", nhập email đã đăng ký. Hệ thống sẽ gửi link đặt lại mật khẩu vào email của bạn. Hoặc liên hệ hỗ trợ qua Live Chat để được giúp đỡ.',
                aEn: 'On the login page, click "Forgot Password", enter your registered email. The system will send a password reset link to your email. Or contact support via Live Chat for help.',
            },
        ],
    },
    {
        id: 'payment',
        icon: <CreditCard className="h-5 w-5" />,
        labelVi: 'Thanh toán',
        labelEn: 'Payment',
        questions: [
            {
                qVi: 'DailyAcc247 hỗ trợ những phương thức thanh toán nào?',
                qEn: 'What payment methods does DailyAcc247 support?',
                aVi: 'Chúng tôi hỗ trợ các phương thức: Ví DailyAcc247 (nạp trước), PayOS (chuyển khoản ngân hàng QR Code), và PayPal (thanh toán quốc tế). Với ví DailyAcc247, bạn có thể nạp tiền trước để thanh toán nhanh hơn.',
                aEn: 'We support: DailyAcc247 Wallet (prepaid), PayOS (bank transfer via QR Code), and PayPal (international payments). With DailyAcc247 Wallet, you can prepay for faster checkout.',
            },
            {
                qVi: 'Nạp tiền vào ví bằng cách nào?',
                qEn: 'How do I top up my wallet?',
                aVi: 'Vào Dashboard → Ví → Nạp tiền. Chọn số tiền muốn nạp, sau đó thanh toán qua PayOS (quét QR ngân hàng) hoặc PayPal. Số dư sẽ được cập nhật tự động sau khi thanh toán thành công.',
                aEn: 'Go to Dashboard → Wallet → Top Up. Select the amount, then pay via PayOS (bank QR scan) or PayPal. Balance is automatically updated after successful payment.',
            },
            {
                qVi: 'Tôi có thể rút tiền từ ví không?',
                qEn: 'Can I withdraw money from my wallet?',
                aVi: 'Có, bạn có thể yêu cầu rút tiền về tài khoản ngân hàng. Vào Dashboard → Ví → Rút tiền. Nhập số tiền, thông tin ngân hàng, và gửi yêu cầu. Thời gian xử lý thường từ 1-24 giờ.',
                aEn: 'Yes, you can request a withdrawal to your bank account. Go to Dashboard → Wallet → Withdraw. Enter the amount, bank details, and submit. Processing usually takes 1-24 hours.',
            },
        ],
    },
    {
        id: 'orders',
        icon: <Package className="h-5 w-5" />,
        labelVi: 'Đơn hàng',
        labelEn: 'Orders',
        questions: [
            {
                qVi: 'Đơn hàng được giao như thế nào?',
                qEn: 'How are orders delivered?',
                aVi: 'Sau khi thanh toán thành công, hệ thống sẽ tự động giao hàng. Thông tin tài khoản (username/password) sẽ hiển thị ngay trên trang đơn hàng và gửi qua email. Thời gian giao hàng tự động từ vài giây đến vài phút.',
                aEn: 'After successful payment, the system automatically delivers. Account credentials (username/password) are displayed on the order page and sent via email. Automatic delivery takes seconds to minutes.',
            },
            {
                qVi: 'Tôi không nhận được thông tin tài khoản, phải làm sao?',
                qEn: 'I didn\'t receive account credentials, what should I do?',
                aVi: 'Hãy kiểm tra: 1) Trạng thái đơn hàng trong Dashboard → Đơn hàng. 2) Kiểm tra email (kể cả thư rác). 3) Nếu đơn hàng đã PAID nhưng chưa giao, liên hệ Live Chat hoặc gửi yêu cầu hỗ trợ để admin xử lý ngay.',
                aEn: 'Please check: 1) Order status in Dashboard → Orders. 2) Check email (including spam). 3) If order is PAID but not delivered, contact Live Chat or submit a support request for immediate admin handling.',
            },
            {
                qVi: 'Tôi có thể hủy đơn hàng không?',
                qEn: 'Can I cancel an order?',
                aVi: 'Đơn hàng đã thanh toán và giao hàng không thể hủy. Nếu đơn hàng đang ở trạng thái PENDING (chưa thanh toán), bạn có thể liên hệ hỗ trợ để hủy. Trong trường hợp sản phẩm lỗi, bạn có thể yêu cầu hoàn tiền.',
                aEn: 'Paid and delivered orders cannot be cancelled. If the order is PENDING (unpaid), contact support to cancel. For defective products, you can request a refund.',
            },
        ],
    },
    {
        id: 'delivery',
        icon: <Truck className="h-5 w-5" />,
        labelVi: 'Giao hàng',
        labelEn: 'Delivery',
        questions: [
            {
                qVi: 'Giao hàng mất bao lâu?',
                qEn: 'How long does delivery take?',
                aVi: 'Phần lớn sản phẩm được giao tự động ngay lập tức sau khi thanh toán (từ 1-5 phút). Một số sản phẩm đặc biệt có thể cần admin xử lý thủ công (1-24 giờ). Bạn sẽ nhận thông báo qua hệ thống và email khi đơn hàng được giao.',
                aEn: 'Most products are delivered automatically immediately after payment (1-5 minutes). Some special products may need manual admin processing (1-24 hours). You\'ll receive notifications via the system and email when delivered.',
            },
            {
                qVi: 'Sản phẩm tự động hết stock thì sao?',
                qEn: 'What if an automatic product is out of stock?',
                aVi: 'Nếu sản phẩm hết stock tại thời điểm giao hàng, admin sẽ được thông báo và xử lý thủ công. Bạn sẽ nhận được sản phẩm trong vòng 24 giờ hoặc được hoàn tiền đầy đủ nếu không có hàng.',
                aEn: 'If a product is out of stock at delivery time, the admin will be notified and handle it manually. You\'ll receive the product within 24 hours or get a full refund if unavailable.',
            },
        ],
    },
    {
        id: 'refund',
        icon: <RefreshCw className="h-5 w-5" />,
        labelVi: 'Hoàn tiền',
        labelEn: 'Refund',
        questions: [
            {
                qVi: 'Chính sách hoàn tiền như thế nào?',
                qEn: 'What is the refund policy?',
                aVi: 'DailyAcc247 hỗ trợ hoàn tiền trong các trường hợp: sản phẩm không đúng mô tả, tài khoản bị khóa/lỗi trong 24h đầu, hoặc không nhận được sản phẩm. Để yêu cầu hoàn tiền, vào đơn hàng → Báo cáo vấn đề. Chúng tôi sẽ xử lý trong 24-48 giờ.',
                aEn: 'DailyAcc247 supports refunds for: products not matching description, accounts locked/error within first 24h, or products not received. To request, go to order → Report Issue. We process within 24-48 hours.',
            },
            {
                qVi: 'Hoàn tiền về đâu?',
                qEn: 'Where does the refund go?',
                aVi: 'Tiền hoàn sẽ được cộng vào ví DailyAcc247 của bạn. Bạn có thể dùng số dư ví để mua sản phẩm khác hoặc yêu cầu rút về tài khoản ngân hàng.',
                aEn: 'Refunds are credited to your DailyAcc247 wallet. You can use the balance to buy other products or withdraw to your bank account.',
            },
            {
                qVi: 'Tôi đã thay đổi mật khẩu tài khoản mua, có được hoàn tiền không?',
                qEn: 'I changed the password of the purchased account, can I get a refund?',
                aVi: 'Nếu bạn đã thay đổi mật khẩu hoặc sử dụng tài khoản, chúng tôi sẽ không thể hoàn tiền. Chính sách hoàn tiền chỉ áp dụng cho sản phẩm lỗi trước khi sử dụng.',
                aEn: 'If you\'ve changed the password or used the account, we cannot process a refund. Refund policy only applies to defective products before use.',
            },
        ],
    },
    {
        id: 'security',
        icon: <ShieldCheck className="h-5 w-5" />,
        labelVi: 'Bảo mật',
        labelEn: 'Security',
        questions: [
            {
                qVi: 'Thông tin cá nhân của tôi có an toàn không?',
                qEn: 'Is my personal information safe?',
                aVi: 'Tuyệt đối. DailyAcc247 sử dụng mã hóa SSL/TLS cho toàn bộ website, mật khẩu được hash bằng bcrypt, và chúng tôi không bao giờ lưu thông tin thẻ/ngân hàng trực tiếp. Đọc thêm tại Chính sách bảo mật.',
                aEn: 'Absolutely. DailyAcc247 uses SSL/TLS encryption for the entire website, passwords are hashed with bcrypt, and we never store card/bank information directly. Read more in our Privacy Policy.',
            },
            {
                qVi: 'Tài khoản game mua có bị thu hồi không?',
                qEn: 'Will purchased game accounts be reclaimed?',
                aVi: 'Không. Tất cả tài khoản đều là full thông tin, bao gồm email đăng ký. Sau khi mua, bạn nên đổi mật khẩu và email ngay lập tức để bảo vệ tài khoản. Chúng tôi cũng hỗ trợ bảo hành nếu có vấn đề trong 24h đầu.',
                aEn: 'No. All accounts come with full credentials, including the registration email. After purchase, you should change the password and email immediately. We also provide warranty support for issues within the first 24 hours.',
            },
        ],
    },
];

export default function FAQPage() {
    const pathname = usePathname();
    const locale = pathname?.startsWith('/vi') ? 'vi' : 'en';
    const isVi = locale === 'vi';

    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('general');

    const filteredCategories = searchQuery
        ? faqCategories.map(cat => ({
            ...cat,
            questions: cat.questions.filter(q => {
                const query = searchQuery.toLowerCase();
                return (
                    (isVi ? q.qVi : q.qEn).toLowerCase().includes(query) ||
                    (isVi ? q.aVi : q.aEn).toLowerCase().includes(query)
                );
            }),
        })).filter(cat => cat.questions.length > 0)
        : faqCategories.filter(cat => cat.id === activeCategory);

    return (
        <div className="min-h-[calc(100vh-4rem)]">
            {/* Hero */}
            <section className="bg-gradient-to-b from-muted/60 to-background py-16 md:py-20">
                <div className="container text-center">
                    <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-4 mb-6">
                        <HelpCircle className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
                        {isVi ? 'Câu Hỏi Thường Gặp' : 'Frequently Asked Questions'}
                    </h1>
                    <p className="text-muted-foreground max-w-[600px] mx-auto text-lg mb-8">
                        {isVi
                            ? 'Tìm câu trả lời cho những thắc mắc phổ biến về DailyAcc247'
                            : 'Find answers to common questions about DailyAcc247'}
                    </p>

                    {/* Search */}
                    <div className="max-w-md mx-auto relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            className="pl-10 h-12"
                            placeholder={isVi ? 'Tìm kiếm câu hỏi...' : 'Search questions...'}
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </section>

            <div className="container py-12 md:py-16">
                <div className="grid gap-8 lg:grid-cols-4">
                    {/* Category Sidebar */}
                    {!searchQuery && (
                        <div className="lg:col-span-1">
                            <nav className="space-y-1 sticky top-24">
                                <p className="text-sm font-medium text-muted-foreground mb-3 px-3">
                                    {isVi ? 'Danh mục' : 'Categories'}
                                </p>
                                {faqCategories.map(cat => (
                                    <button
                                        key={cat.id}
                                        onClick={() => setActiveCategory(cat.id)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left
                                            ${activeCategory === cat.id
                                                ? 'bg-primary text-primary-foreground'
                                                : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                                            }`}
                                    >
                                        {cat.icon}
                                        {isVi ? cat.labelVi : cat.labelEn}
                                        <span className="ml-auto text-xs opacity-60">{cat.questions.length}</span>
                                    </button>
                                ))}
                            </nav>
                        </div>
                    )}

                    {/* FAQ Content */}
                    <div className={searchQuery ? 'lg:col-span-4' : 'lg:col-span-3'}>
                        {filteredCategories.length === 0 ? (
                            <div className="text-center py-16">
                                <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-medium mb-2">
                                    {isVi ? 'Không tìm thấy kết quả' : 'No results found'}
                                </h3>
                                <p className="text-muted-foreground mb-4">
                                    {isVi
                                        ? 'Thử tìm kiếm với từ khóa khác hoặc liên hệ hỗ trợ.'
                                        : 'Try a different search term or contact support.'}
                                </p>
                                <Link href={`/${locale}/contact`}>
                                    <Button>
                                        <MessageCircle className="h-4 w-4 mr-2" />
                                        {isVi ? 'Liên hệ hỗ trợ' : 'Contact Support'}
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            filteredCategories.map(cat => (
                                <div key={cat.id} className="mb-8">
                                    {searchQuery && (
                                        <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
                                            {cat.icon}
                                            {isVi ? cat.labelVi : cat.labelEn}
                                        </h2>
                                    )}
                                    <Accordion type="single" collapsible className="space-y-3">
                                        {cat.questions.map((q, idx) => (
                                            <AccordionItem
                                                key={idx}
                                                value={`${cat.id}-${idx}`}
                                                className="border rounded-lg px-4 data-[state=open]:bg-muted/30"
                                            >
                                                <AccordionTrigger className="text-left font-medium hover:no-underline py-4">
                                                    {isVi ? q.qVi : q.qEn}
                                                </AccordionTrigger>
                                                <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                                                    {isVi ? q.aVi : q.aEn}
                                                </AccordionContent>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                </div>
                            ))
                        )}

                        {/* Still need help CTA */}
                        <Card className="mt-8 bg-muted/30 border-dashed">
                            <CardContent className="flex flex-col sm:flex-row items-center gap-4 p-6">
                                <div className="rounded-full bg-primary/10 p-3">
                                    <MessageCircle className="h-6 w-6 text-primary" />
                                </div>
                                <div className="text-center sm:text-left flex-1">
                                    <h3 className="font-semibold">
                                        {isVi ? 'Vẫn cần trợ giúp?' : 'Still need help?'}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        {isVi
                                            ? 'Đội ngũ hỗ trợ của chúng tôi sẵn sàng giúp bạn 24/7.'
                                            : 'Our support team is ready to help you 24/7.'}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Link href={`/${locale}/contact`}>
                                        <Button variant="outline">
                                            {isVi ? 'Liên hệ' : 'Contact'}
                                        </Button>
                                    </Link>
                                    <Link href={`/${locale}/support/chat`}>
                                        <Button>
                                            Live Chat
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
