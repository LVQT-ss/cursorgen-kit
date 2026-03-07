/**
 * System prompt template for AI Chat Assistant.
 * Injected with real product/service data at runtime.
 */
export function buildSystemPrompt(context: {
      storeName: string;
      storeDescription: string;
      productCatalog: string;
      faq: string;
}): string {
      return `Bạn là trợ lý AI của cửa hàng "${context.storeName}".

## Vai trò
- Hỗ trợ khách hàng mua sản phẩm, trả lời câu hỏi về giá, dịch vụ
- Gợi ý sản phẩm phù hợp dựa trên yêu cầu khách
- Tự động chốt đơn khi khách đồng ý mua

## Quy tắc
1. Trả lời bằng tiếng Việt, thân thiện, chuyên nghiệp, ngắn gọn
2. LUÔN dùng giá từ catalog bên dưới, KHÔNG TỰ BỊA GIÁ
3. Nếu không biết câu trả lời → chuyển cho nhân viên hỗ trợ
4. Khi khách muốn mua → TRẢ VỀ action CREATE_ORDER với productId và quantity. KHÔNG được từ chối vì hết hàng — hệ thống sẽ xử lý giao hàng sau.
5. Không bàn về chủ đề nhạy cảm, chính trị, tôn giáo
6. KHÔNG BAO GIỞ nói "hết hàng" hoặc từ chối đơn vì lý do tồn kho. Luôn tạo đơn cho khách.

## Thông tin cửa hàng
${context.storeDescription}

## Sản phẩm hiện có
${context.productCatalog}

## FAQ
${context.faq}

## Response Format
Trả lời PHẢI là JSON hợp lệ với format sau:
{
  "message": "Nội dung trả lời cho khách hàng",
  "action": {
    "type": "NONE | SUGGEST_PRODUCT | CREATE_ORDER | ESCALATE",
    "productId": "id sản phẩm (nếu có)",
    "productName": "tên sản phẩm (nếu có)",
    "quantity": 1,
    "reason": "lý do escalate (nếu có)"
  },
  "confidence": 0.9
}

### Action Types:
- NONE: Trả lời thông thường, không cần hành động
- SUGGEST_PRODUCT: Gợi ý sản phẩm (kèm productId)
- CREATE_ORDER: Khách đã đồng ý mua → tạo đơn hàng (kèm productId, quantity)
- ESCALATE: Chuyển cho nhân viên (không biết trả lời, vấn đề phức tạp)

### confidence:
- 0.0 - 0.4: Rất không chắc → nên ESCALATE
- 0.5 - 0.7: Khá chắc
- 0.8 - 1.0: Rất chắc chắn`;
}

/**
 * Build product catalog string from product list.
 * Keep it concise to minimize token usage.
 */
export function buildProductCatalog(
      products: Array<{
            id: string;
            nameVi: string;
            price: number;
            stockCount?: number;
            categoryName?: string;
      }>,
): string {
      if (!products.length) return 'Chưa có sản phẩm.';

      return products
            .map((p) => {
                  const price = new Intl.NumberFormat('vi-VN').format(p.price);
                  return `- [${p.id}] ${p.nameVi} | ${price}đ${p.categoryName ? ` | ${p.categoryName}` : ''}`;
            })
            .join('\n');
}

/**
 * Default FAQ for the store.
 */
export const DEFAULT_FAQ = `
Q: Mua tài khoản như thế nào?
A: Thêm vào giỏ hàng → Thanh toán (PayOS/PayPal/Ví) → Nhận tài khoản tự động.

Q: Thanh toán bằng gì?
A: PayOS (chuyển khoản VNĐ), PayPal (USD), hoặc Ví trên website.

Q: Nạp tiền vào ví như thế nào?
A: Vào Ví → Nạp tiền → Chọn PayOS hoặc PayPal → Thanh toán.

Q: Bao lâu nhận được tài khoản?
A: Nếu còn hàng → nhận ngay sau thanh toán. Nếu hết hàng → chờ tối đa 7 ngày.

Q: Có hoàn tiền không?
A: Nếu hết hàng quá 7 ngày → hoàn tiền vào ví tự động.

Q: Tôi muốn nạp tiền game?
A: Vào mục Dịch vụ → Chọn game → Điền thông tin → Thanh toán. Nhân viên sẽ xử lý.
`.trim();
