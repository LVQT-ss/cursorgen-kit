'use client';

import { FileText, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { usePathname } from 'next/navigation';

const sections = [
      {
            id: 'intro',
            titleVi: '1. Giới thiệu',
            titleEn: '1. Introduction',
            contentVi: `Chào mừng bạn đến với DailyAcc247. Bằng việc truy cập và sử dụng website dailyacc247.com (sau đây gọi là "Dịch vụ"), bạn đồng ý tuân thủ và chịu ràng buộc bởi các điều khoản và điều kiện sau đây. Nếu bạn không đồng ý với bất kỳ phần nào của điều khoản này, vui lòng không sử dụng Dịch vụ.

DailyAcc247 là nền tảng thương mại điện tử chuyên cung cấp tài khoản game, dịch vụ nạp tiền game, tài khoản AI và công cụ bản quyền, cùng giao dịch CS2 Skins. Chúng tôi hoạt động theo pháp luật Việt Nam và cam kết bảo vệ quyền lợi của người dùng.`,
            contentEn: `Welcome to DailyAcc247. By accessing and using the website dailyacc247.com (hereinafter "the Service"), you agree to comply with and be bound by the following terms and conditions. If you do not agree with any part of these terms, please do not use the Service.

DailyAcc247 is an e-commerce platform specializing in game accounts, game top-up services, AI and licensed tool accounts, and CS2 Skin trading. We operate under Vietnamese law and are committed to protecting user rights.`,
      },
      {
            id: 'eligibility',
            titleVi: '2. Điều kiện sử dụng',
            titleEn: '2. Eligibility',
            contentVi: `• Người dùng phải từ 16 tuổi trở lên hoặc có sự đồng ý của phụ huynh/người giám hộ.
• Mỗi người chỉ được sở hữu một tài khoản DailyAcc247.
• Bạn chịu trách nhiệm bảo mật thông tin đăng nhập của mình.
• Tài khoản không được phép chuyển nhượng cho người khác.
• Bạn cam kết cung cấp thông tin chính xác khi đăng ký và sử dụng Dịch vụ.`,
            contentEn: `• Users must be at least 16 years old or have parental/guardian consent.
• Each person may only own one DailyAcc247 account.
• You are responsible for maintaining the security of your login credentials.
• Accounts are non-transferable.
• You agree to provide accurate information when registering and using the Service.`,
      },
      {
            id: 'products',
            titleVi: '3. Sản phẩm và dịch vụ',
            titleEn: '3. Products & Services',
            contentVi: `DailyAcc247 cung cấp các loại sản phẩm và dịch vụ sau:

a) Tài khoản game: Các tài khoản game đã được tạo sẵn với thông tin đầy đủ. Sau khi mua, bạn nên thay đổi mật khẩu và thông tin bảo mật ngay lập tức.

b) Tài khoản AI & Công cụ bản quyền: Tài khoản ChatGPT, Canva, Adobe, Figma... dùng chung hoặc riêng, nâng cấp chính chủ. Mỗi sản phẩm có thời hạn sử dụng cụ thể được ghi rõ trong mô tả.

c) Nạp tiền game: Dịch vụ nạp tiền vào các game phổ biến. Bạn cần cung cấp đúng thông tin game (UID, username...) để đảm bảo nạp đúng tài khoản.

d) CS2 Skins: Giao dịch skin Counter-Strike 2. Giá skin có thể thay đổi theo thị trường.

e) Dịch vụ làm web/app: Dịch vụ thiết kế và phát triển website, ứng dụng di động. Thời gian và quy trình được thỏa thuận riêng cho từng dự án.

Chúng tôi nỗ lực mô tả sản phẩm chính xác nhất có thể, nhưng không đảm bảo 100% không có sai sót. Nếu phát hiện sản phẩm không đúng mô tả, vui lòng liên hệ hỗ trợ để được giải quyết.`,
            contentEn: `DailyAcc247 provides the following products and services:

a) Game Accounts: Pre-created game accounts with full credentials. After purchase, you should immediately change the password and security information.

b) AI & Licensed Tool Accounts: ChatGPT, Canva, Adobe, Figma accounts... shared or private, owner upgrades. Each product has a specific validity period stated in the description.

c) Game Top-ups: Top-up services for popular games. You must provide correct game information (UID, username...) to ensure accurate top-up.

d) CS2 Skins: Counter-Strike 2 skin trading. Skin prices may fluctuate with the market.

e) Web/App Development: Website design and mobile app development. Timeline and process are individually agreed upon for each project.

We strive to describe products as accurately as possible but do not guarantee 100% accuracy. If you find a product not matching its description, please contact support for resolution.`,
      },
      {
            id: 'payment',
            titleVi: '4. Thanh toán',
            titleEn: '4. Payment',
            contentVi: `• Tất cả giá niêm yết trên DailyAcc247 là Việt Nam Đồng (VNĐ) trừ khi có ghi chú khác.
• Chúng tôi chấp nhận thanh toán qua: Ví DailyAcc247, PayOS (chuyển khoản ngân hàng QR), PayPal.
• Thanh toán qua ví DailyAcc247 được xử lý tự động ngay lập tức.
• Thanh toán qua PayOS/PayPal sẽ được xử lý sau khi hệ thống xác nhận giao dịch thành công.
• Bạn không được sử dụng phương thức thanh toán giả mạo hoặc trái phép.
• DailyAcc247 có quyền thay đổi giá sản phẩm bất kỳ lúc nào mà không cần thông báo trước.`,
            contentEn: `• All prices listed on DailyAcc247 are in Vietnamese Dong (VND) unless otherwise noted.
• We accept payments via: DailyAcc247 Wallet, PayOS (bank transfer via QR), PayPal.
• Wallet payments are processed automatically and immediately.
• PayOS/PayPal payments are processed after the system confirms a successful transaction.
• You may not use fraudulent or unauthorized payment methods.
• DailyAcc247 reserves the right to change product prices at any time without prior notice.`,
      },
      {
            id: 'delivery',
            titleVi: '5. Giao hàng',
            titleEn: '5. Delivery',
            contentVi: `• Phần lớn sản phẩm được giao tự động trong vòng 1-5 phút sau khi thanh toán thành công.
• Thông tin tài khoản sẽ hiển thị trên trang đơn hàng và gửi qua email đã đăng ký.
• Một số sản phẩm đặc biệt có thể cần xử lý thủ công, thời gian giao hàng từ 1-24 giờ.
• Nếu sản phẩm hết stock, admin sẽ xử lý trong 24 giờ hoặc hoàn tiền đầy đủ.
• DailyAcc247 không chịu trách nhiệm cho việc giao hàng chậm do nguyên nhân bất khả kháng.`,
            contentEn: `• Most products are delivered automatically within 1-5 minutes after successful payment.
• Account credentials are displayed on the order page and sent to your registered email.
• Some special products may require manual processing, with delivery within 1-24 hours.
• If a product is out of stock, admin will process within 24 hours or issue a full refund.
• DailyAcc247 is not liable for delivery delays caused by force majeure events.`,
      },
      {
            id: 'refund',
            titleVi: '6. Hoàn tiền và đổi trả',
            titleEn: '6. Refunds & Returns',
            contentVi: `Chính sách hoàn tiền của DailyAcc247:

a) Trường hợp được hoàn tiền:
• Sản phẩm không đúng mô tả (ví dụ: rank, level, skins không khớp).
• Tài khoản bị khóa/lỗi trong vòng 24 giờ đầu tiên sau khi mua (không phải do hành vi của bạn).
• Không nhận được sản phẩm sau 24 giờ kể từ khi thanh toán.

b) Trường hợp KHÔNG được hoàn tiền:
• Bạn đã thay đổi mật khẩu hoặc sử dụng tài khoản.
• Tài khoản bị khóa do vi phạm quy định của nhà phát hành game (hack, cheat...).
• Đã quá 24 giờ kể từ khi nhận sản phẩm.
• Sản phẩm dịch vụ (nạp tiền, boosting) đã hoàn thành.

c) Quy trình hoàn tiền:
1. Vào Dashboard → Đơn hàng → Chọn đơn → Báo cáo vấn đề.
2. Mô tả chi tiết vấn đề kèm bằng chứng (ảnh chụp màn hình nếu có).
3. Admin sẽ xem xét trong 24-48 giờ.
4. Tiền hoàn sẽ được cộng vào ví DailyAcc247 của bạn.`,
            contentEn: `DailyAcc247 Refund Policy:

a) Eligible for refund:
• Product doesn't match description (e.g., rank, level, skins don't match).
• Account locked/error within the first 24 hours after purchase (not due to your actions).
• Product not received within 24 hours after payment.

b) NOT eligible for refund:
• You've changed the password or used the account.
• Account locked due to game publisher violations (hacking, cheating...).
• More than 24 hours since receiving the product.
• Service products (top-ups, boosting) that have been completed.

c) Refund process:
1. Go to Dashboard → Orders → Select order → Report Issue.
2. Describe the issue in detail with evidence (screenshots if possible).
3. Admin will review within 24-48 hours.
4. Refund will be credited to your DailyAcc247 wallet.`,
      },
      {
            id: 'prohibited',
            titleVi: '7. Hành vi bị cấm',
            titleEn: '7. Prohibited Conduct',
            contentVi: `Khi sử dụng DailyAcc247, bạn KHÔNG được:
• Sử dụng dịch vụ cho mục đích bất hợp pháp.
• Cố gắng xâm nhập, tấn công hoặc phá hoại hệ thống.
• Tạo nhiều tài khoản để lợi dụng chương trình khuyến mãi.
• Gian lận thanh toán hoặc sử dụng phương thức thanh toán trái phép.
• Bán lại tài khoản DailyAcc247 của bạn cho người khác.
• Cung cấp thông tin sai lệch khi liên hệ hỗ trợ.
• Sử dụng bot, script hoặc công cụ tự động để tương tác với dịch vụ.
• Phỉ báng, quấy rối hoặc đe dọa nhân viên hỗ trợ.

Vi phạm các quy định trên có thể dẫn đến: khóa tài khoản vĩnh viễn, tịch thu số dư ví, và có thể bị truy cứu trách nhiệm pháp lý.`,
            contentEn: `When using DailyAcc247, you must NOT:
• Use the service for illegal purposes.
• Attempt to hack, attack, or damage the system.
• Create multiple accounts to exploit promotions.
• Commit payment fraud or use unauthorized payment methods.
• Resell your DailyAcc247 account to others.
• Provide false information when contacting support.
• Use bots, scripts, or automated tools to interact with the service.
• Defame, harass, or threaten support staff.

Violations may result in: permanent account suspension, wallet balance forfeiture, and potential legal action.`,
      },
      {
            id: 'liability',
            titleVi: '8. Giới hạn trách nhiệm',
            titleEn: '8. Limitation of Liability',
            contentVi: `• DailyAcc247 không chịu trách nhiệm cho bất kỳ thiệt hại gián tiếp, ngẫu nhiên hoặc hậu quả nào.
• Trách nhiệm bồi thường tối đa của chúng tôi giới hạn ở giá trị đơn hàng liên quan.
• Chúng tôi không đảm bảo dịch vụ hoạt động liên tục, không bị gián đoạn hoặc không có lỗi.
• DailyAcc247 không chịu trách nhiệm khi nhà phát hành game thay đổi chính sách dẫn đến ảnh hưởng sản phẩm.
• Bạn chịu toàn bộ trách nhiệm về cách sử dụng sản phẩm sau khi nhận hàng.`,
            contentEn: `• DailyAcc247 is not liable for any indirect, incidental, or consequential damages.
• Our maximum compensation liability is limited to the value of the related order.
• We do not guarantee the service will be continuous, uninterrupted, or error-free.
• DailyAcc247 is not responsible when game publishers change policies affecting products.
• You bear full responsibility for how you use products after delivery.`,
      },
      {
            id: 'changes',
            titleVi: '9. Thay đổi điều khoản',
            titleEn: '9. Changes to Terms',
            contentVi: `DailyAcc247 có quyền cập nhật, sửa đổi hoặc thay thế bất kỳ phần nào của Điều khoản dịch vụ này vào bất kỳ lúc nào. Các thay đổi quan trọng sẽ được thông báo qua email hoặc thông báo trên website. Việc bạn tiếp tục sử dụng Dịch vụ sau khi thay đổi có hiệu lực đồng nghĩa với việc bạn chấp nhận các điều khoản mới.

Ngày cập nhật cuối cùng: 26/02/2026.`,
            contentEn: `DailyAcc247 reserves the right to update, modify, or replace any part of these Terms of Service at any time. Significant changes will be notified via email or website announcements. Your continued use of the Service after changes take effect constitutes acceptance of the new terms.

Last updated: February 26, 2026.`,
      },
      {
            id: 'contact',
            titleVi: '10. Liên hệ',
            titleEn: '10. Contact',
            contentVi: `Nếu bạn có câu hỏi về Điều khoản dịch vụ, vui lòng liên hệ:
• Email: support@dailyacc247.com
• Zalo: 0123 456 789
• Live Chat: Truy cập website DailyAcc247
• Địa chỉ: Thành phố Hồ Chí Minh, Việt Nam`,
            contentEn: `If you have questions about these Terms of Service, please contact:
• Email: support@dailyacc247.com
• Zalo: 0123 456 789
• Live Chat: Visit DailyAcc247 website
• Address: Ho Chi Minh City, Vietnam`,
      },
];

export default function TermsPage() {
      const pathname = usePathname();
      const locale = pathname?.startsWith('/vi') ? 'vi' : 'en';
      const isVi = locale === 'vi';

      return (
            <div className="min-h-[calc(100vh-4rem)]">
                  {/* Hero */}
                  <section className="bg-gradient-to-b from-muted/60 to-background py-16 md:py-20">
                        <div className="container text-center">
                              <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-4 mb-6">
                                    <FileText className="h-8 w-8 text-primary" />
                              </div>
                              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
                                    {isVi ? 'Điều Khoản Dịch Vụ' : 'Terms of Service'}
                              </h1>
                              <p className="text-muted-foreground max-w-[600px] mx-auto">
                                    {isVi
                                          ? 'Cập nhật lần cuối: 26/02/2026. Vui lòng đọc kỹ trước khi sử dụng dịch vụ.'
                                          : 'Last updated: February 26, 2026. Please read carefully before using our service.'}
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
