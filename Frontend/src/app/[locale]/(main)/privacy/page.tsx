'use client';

import { Shield, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { usePathname } from 'next/navigation';

const sections = [
      {
            id: 'intro',
            titleVi: '1. Giới thiệu',
            titleEn: '1. Introduction',
            contentVi: `DailyAcc247 ("chúng tôi", "của chúng tôi") cam kết bảo vệ quyền riêng tư của bạn. Chính sách bảo mật này giải thích cách chúng tôi thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân của bạn khi sử dụng website dailyacc247.com và các dịch vụ liên quan.

Bằng việc sử dụng Dịch vụ, bạn đồng ý với việc thu thập và sử dụng thông tin theo chính sách này. Chúng tôi tuân thủ các quy định về bảo vệ dữ liệu cá nhân theo pháp luật Việt Nam.`,
            contentEn: `DailyAcc247 ("we", "our", "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, store, and protect your personal information when using dailyacc247.com and related services.

By using the Service, you agree to the collection and use of information in accordance with this policy. We comply with personal data protection regulations under Vietnamese law.`,
      },
      {
            id: 'collection',
            titleVi: '2. Thông tin chúng tôi thu thập',
            titleEn: '2. Information We Collect',
            contentVi: `a) Thông tin bạn cung cấp trực tiếp:
• Thông tin đăng ký: Họ tên, email, số điện thoại (tùy chọn).
• Thông tin thanh toán: Mã giao dịch, phương thức thanh toán. Chúng tôi KHÔNG lưu trữ thông tin thẻ ngân hàng — việc thanh toán được xử lý qua PayOS và PayPal.
• Thông tin hỗ trợ: Nội dung chat, yêu cầu hỗ trợ, phản hồi.
• Thông tin đơn hàng: Lịch sử mua hàng, sản phẩm đã mua, mã đơn hàng.

b) Thông tin tự động thu thập:
• Thông tin thiết bị: Loại trình duyệt, hệ điều hành, kích thước màn hình.
• Thông tin truy cập: Địa chỉ IP, thời gian truy cập, trang đã xem.
• Cookies: Chúng tôi sử dụng cookies và công nghệ tương tự để cải thiện trải nghiệm người dùng. Xem phần Cookies bên dưới.

c) Thông tin từ bên thứ ba:
• Thông tin thanh toán từ PayOS/PayPal (trạng thái giao dịch, mã tham chiếu).
• Thông tin đăng nhập xã hội (nếu có trong tương lai).`,
            contentEn: `a) Information you provide directly:
• Registration info: Full name, email, phone number (optional).
• Payment info: Transaction codes, payment methods. We do NOT store bank card information — payments are processed through PayOS and PayPal.
• Support info: Chat content, support requests, feedback.
• Order info: Purchase history, products bought, order numbers.

b) Automatically collected information:
• Device info: Browser type, operating system, screen size.
• Access info: IP address, access time, pages viewed.
• Cookies: We use cookies and similar technologies to improve user experience. See the Cookies section below.

c) Third-party information:
• Payment info from PayOS/PayPal (transaction status, reference codes).
• Social login information (if available in the future).`,
      },
      {
            id: 'usage',
            titleVi: '3. Cách chúng tôi sử dụng thông tin',
            titleEn: '3. How We Use Information',
            contentVi: `Chúng tôi sử dụng thông tin thu thập để:

• Cung cấp và duy trì Dịch vụ: Xử lý đơn hàng, giao hàng tự động, quản lý tài khoản.
• Hỗ trợ khách hàng: Xử lý yêu cầu hỗ trợ, phản hồi khiếu nại, cải thiện dịch vụ CSKH.
• Bảo mật: Phát hiện gian lận, ngăn chặn lạm dụng, xác minh thanh toán.
• Cải thiện dịch vụ: Phân tích cách người dùng tương tác để optimize trải nghiệm.
• Giao tiếp: Gửi thông báo đơn hàng, cập nhật dịch vụ, chương trình khuyến mãi (bạn có thể opt-out).
• Tuân thủ pháp luật: Đáp ứng yêu cầu pháp lý, giải quyết tranh chấp.

Chúng tôi KHÔNG bán, cho thuê hoặc chia sẻ thông tin cá nhân cho bên thứ ba vì mục đích tiếp thị.`,
            contentEn: `We use collected information to:

• Provide and maintain the Service: Process orders, automatic delivery, account management.
• Customer support: Handle support requests, respond to complaints, improve CS service.
• Security: Detect fraud, prevent abuse, verify payments.
• Improve service: Analyze user interactions to optimize experience.
• Communication: Send order notifications, service updates, promotions (you can opt-out).
• Legal compliance: Meet legal requirements, resolve disputes.

We do NOT sell, rent, or share personal information with third parties for marketing purposes.`,
      },
      {
            id: 'storage',
            titleVi: '4. Lưu trữ và bảo mật dữ liệu',
            titleEn: '4. Data Storage & Security',
            contentVi: `Chúng tôi áp dụng nhiều biện pháp bảo mật để bảo vệ thông tin của bạn:

• Mã hóa SSL/TLS: Toàn bộ dữ liệu truyền giữa trình duyệt và server được mã hóa.
• Mã hóa mật khẩu: Mật khẩu được hash bằng thuật toán bcrypt, không thể giải mã ngược.
• Bảo mật cơ sở dữ liệu: Database được bảo vệ bằng nhiều lớp tường lửa và kiểm soát truy cập.
• Không lưu thông tin thẻ: Chúng tôi không lưu trữ trực tiếp thông tin thẻ ngân hàng hoặc tài khoản thanh toán.
• JWT Token: Sử dụng JSON Web Token với thời gian hết hạn để xác thực phiên làm việc.
• Kiểm tra định kỳ: Hệ thống được giám sát và cập nhật bảo mật thường xuyên.

Dữ liệu được lưu trữ trên server bảo mật. Chúng tôi giữ dữ liệu của bạn trong suốt thời gian tài khoản hoạt động hoặc theo yêu cầu pháp luật.`,
            contentEn: `We implement multiple security measures to protect your information:

• SSL/TLS Encryption: All data transmitted between your browser and our servers is encrypted.
• Password Hashing: Passwords are hashed using bcrypt algorithm and cannot be reverse-decoded.
• Database Security: Databases are protected by multiple layers of firewalls and access controls.
• No Card Storage: We do not directly store bank card or payment account information.
• JWT Tokens: JSON Web Tokens with expiration times are used for session authentication.
• Regular Audits: Systems are monitored and security-updated regularly.

Data is stored on secure servers. We retain your data for as long as your account is active or as required by law.`,
      },
      {
            id: 'cookies',
            titleVi: '5. Cookies',
            titleEn: '5. Cookies',
            contentVi: `DailyAcc247 sử dụng cookies và công nghệ tương tự cho các mục đích sau:

• Cookies thiết yếu: Duy trì phiên đăng nhập, giỏ hàng, ngôn ngữ ưa thích. Không thể tắt.
• Cookies phân tích: Giúp chúng tôi hiểu cách người dùng tương tác với website (trang xem, thời gian dành trên trang). Dữ liệu được ẩn danh hóa.
• Cookies chức năng: Ghi nhớ tùy chọn của bạn (theme sáng/tối, ngôn ngữ).

Bạn có thể quản lý cookies thông qua cài đặt trình duyệt. Tuy nhiên, việc tắt cookies thiết yếu có thể ảnh hưởng đến chức năng website.`,
            contentEn: `DailyAcc247 uses cookies and similar technologies for the following purposes:

• Essential Cookies: Maintain login sessions, shopping cart, preferred language. Cannot be disabled.
• Analytics Cookies: Help us understand how users interact with the website (pages viewed, time spent). Data is anonymized.
• Functional Cookies: Remember your preferences (light/dark theme, language).

You can manage cookies through your browser settings. However, disabling essential cookies may affect website functionality.`,
      },
      {
            id: 'sharing',
            titleVi: '6. Chia sẻ thông tin',
            titleEn: '6. Information Sharing',
            contentVi: `Chúng tôi chỉ chia sẻ thông tin cá nhân trong các trường hợp sau:

• Đối tác thanh toán: PayOS, PayPal — chỉ thông tin cần thiết để xử lý giao dịch.
• Yêu cầu pháp lý: Khi có yêu cầu hợp pháp từ cơ quan nhà nước có thẩm quyền.
• Bảo vệ quyền lợi: Khi cần thiết để bảo vệ quyền lợi, an toàn của DailyAcc247 và người dùng khác.
• Với sự đồng ý của bạn: Trong bất kỳ trường hợp nào khác, chúng tôi sẽ xin phép trước.

Trong mọi trường hợp, chúng tôi chỉ chia sẻ thông tin tối thiểu cần thiết và yêu cầu bên nhận bảo mật thông tin.`,
            contentEn: `We only share personal information in the following cases:

• Payment partners: PayOS, PayPal — only information necessary to process transactions.
• Legal requirements: When legally required by competent government authorities.
• Protecting rights: When necessary to protect the rights and safety of DailyAcc247 and other users.
• With your consent: In any other case, we will ask permission first.

In all cases, we only share the minimum necessary information and require recipients to maintain confidentiality.`,
      },
      {
            id: 'rights',
            titleVi: '7. Quyền của bạn',
            titleEn: '7. Your Rights',
            contentVi: `Bạn có các quyền sau đối với dữ liệu cá nhân:

• Quyền truy cập: Xem thông tin cá nhân chúng tôi lưu trữ về bạn.
• Quyền chỉnh sửa: Cập nhật, sửa đổi thông tin cá nhân không chính xác.
• Quyền xóa: Yêu cầu xóa tài khoản và dữ liệu cá nhân (tuân theo quy định pháp luật về lưu trữ).
• Quyền từ chối: Từ chối nhận email tiếp thị/quảng cáo.
• Quyền di chuyển: Yêu cầu xuất dữ liệu cá nhân ở định dạng có thể đọc được.

Để thực hiện các quyền trên, liên hệ: support@dailyacc247.com. Chúng tôi sẽ phản hồi trong vòng 30 ngày.`,
            contentEn: `You have the following rights regarding your personal data:

• Right to access: View personal information we store about you.
• Right to rectification: Update or correct inaccurate personal information.
• Right to deletion: Request account and personal data deletion (subject to legal retention requirements).
• Right to object: Opt out of marketing/promotional emails.
• Right to portability: Request export of personal data in a readable format.

To exercise these rights, contact: support@dailyacc247.com. We will respond within 30 days.`,
      },
      {
            id: 'children',
            titleVi: '8. Bảo vệ trẻ em',
            titleEn: '8. Children\'s Privacy',
            contentVi: `DailyAcc247 không cố ý thu thập thông tin cá nhân từ trẻ em dưới 16 tuổi. Nếu bạn dưới 16 tuổi, vui lòng không cung cấp thông tin cá nhân mà không có sự đồng ý của phụ huynh hoặc người giám hộ.

Nếu chúng tôi phát hiện đã thu thập thông tin của trẻ em dưới 16 tuổi mà không có sự đồng ý phù hợp, chúng tôi sẽ xóa thông tin đó ngay lập tức. Phụ huynh hoặc người giám hộ có thể liên hệ chúng tôi để yêu cầu xóa.`,
            contentEn: `DailyAcc247 does not knowingly collect personal information from children under 16. If you are under 16, please do not provide personal information without parental or guardian consent.

If we discover we have collected information from a child under 16 without appropriate consent, we will delete it immediately. Parents or guardians can contact us to request deletion.`,
      },
      {
            id: 'changes',
            titleVi: '9. Thay đổi chính sách',
            titleEn: '9. Policy Changes',
            contentVi: `Chúng tôi có thể cập nhật Chính sách bảo mật theo thời gian. Các thay đổi quan trọng sẽ được thông báo qua:
• Email đến tài khoản đã đăng ký.
• Thông báo trên website.
• Cập nhật ngày "Cập nhật lần cuối" ở đầu trang.

Chúng tôi khuyến khích bạn kiểm tra trang này định kỳ để cập nhật các thay đổi.

Ngày cập nhật cuối cùng: 26/02/2026.`,
            contentEn: `We may update this Privacy Policy from time to time. Significant changes will be notified via:
• Email to your registered account.
• Website announcements.
• Updated "Last Updated" date at the top of this page.

We encourage you to periodically review this page for changes.

Last updated: February 26, 2026.`,
      },
      {
            id: 'contact',
            titleVi: '10. Liên hệ',
            titleEn: '10. Contact Us',
            contentVi: `Nếu bạn có câu hỏi hoặc lo ngại về Chính sách bảo mật, vui lòng liên hệ:

• Email: support@dailyacc247.com
• Zalo: 0123 456 789
• Live Chat: Truy cập website DailyAcc247
• Địa chỉ: Thành phố Hồ Chí Minh, Việt Nam

Chúng tôi cam kết giải quyết mọi thắc mắc về quyền riêng tư trong thời gian sớm nhất.`,
            contentEn: `If you have questions or concerns about this Privacy Policy, please contact:

• Email: support@dailyacc247.com
• Zalo: 0123 456 789
• Live Chat: Visit DailyAcc247 website
• Address: Ho Chi Minh City, Vietnam

We are committed to resolving all privacy inquiries as quickly as possible.`,
      },
];

export default function PrivacyPage() {
      const pathname = usePathname();
      const locale = pathname?.startsWith('/vi') ? 'vi' : 'en';
      const isVi = locale === 'vi';

      return (
            <div className="min-h-[calc(100vh-4rem)]">
                  {/* Hero */}
                  <section className="bg-gradient-to-b from-muted/60 to-background py-16 md:py-20">
                        <div className="container text-center">
                              <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-4 mb-6">
                                    <Shield className="h-8 w-8 text-primary" />
                              </div>
                              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
                                    {isVi ? 'Chính Sách Bảo Mật' : 'Privacy Policy'}
                              </h1>
                              <p className="text-muted-foreground max-w-[600px] mx-auto">
                                    {isVi
                                          ? 'Cập nhật lần cuối: 26/02/2026. Chúng tôi cam kết bảo vệ thông tin cá nhân của bạn.'
                                          : 'Last updated: February 26, 2026. We are committed to protecting your personal information.'}
                              </p>
                        </div>
                  </section>

                  <div className="container py-12 md:py-16">
                        <div className="grid gap-8 lg:grid-cols-4">
                              {/* Table of Contents */}
                              <div className="lg:col-span-1">
                                    <Card className="sticky top-24">
                                          <CardContent className="p-4">
                                                <p className="text-sm font-medium mb-3">{isVi ? 'Mục lục' : 'Table of Contents'}</p>
                                                <nav className="space-y-1">
                                                      {sections.map(s => (
                                                            <a
                                                                  key={s.id}
                                                                  href={`#${s.id}`}
                                                                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground py-1.5 px-2 rounded-md hover:bg-muted transition-colors"
                                                            >
                                                                  <ChevronRight className="h-3 w-3 flex-shrink-0" />
                                                                  <span className="truncate">{isVi ? s.titleVi : s.titleEn}</span>
                                                            </a>
                                                      ))}
                                                </nav>
                                          </CardContent>
                                    </Card>
                              </div>

                              {/* Content */}
                              <div className="lg:col-span-3">
                                    <Card>
                                          <CardContent className="p-6 md:p-8">
                                                <div className="prose prose-sm dark:prose-invert max-w-none">
                                                      {sections.map((s, idx) => (
                                                            <div key={s.id} id={s.id} className="scroll-mt-24">
                                                                  {idx > 0 && <Separator className="my-8" />}
                                                                  <h2 className="text-xl font-bold mb-4">{isVi ? s.titleVi : s.titleEn}</h2>
                                                                  <div className="text-muted-foreground leading-relaxed whitespace-pre-line">
                                                                        {isVi ? s.contentVi : s.contentEn}
                                                                  </div>
                                                            </div>
                                                      ))}
                                                </div>
                                          </CardContent>
                                    </Card>
                              </div>
                        </div>
                  </div>
            </div>
      );
}
