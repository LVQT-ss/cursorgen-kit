import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const quickReplies = [
  // CHÀO HỎI & CHUNG
  {
    title: 'Chào khách',
    category: 'GENERAL',
    content: 'Chào bạn, Dạ mình là nhân viên KeyHay đây ạ. Bạn cần hỗ trợ vấn đề gì cứ nhắn mình nhé!',
  },
  {
    title: 'Xin mã đơn/hình ảnh',
    category: 'GENERAL',
    content: 'Dạ để hỗ trợ nhanh nhất, bạn cho mình xin thêm hình ảnh hoặc mã đơn hàng (nếu có) nhé.',
  },
  {
    title: 'Chờ kiểm tra',
    category: 'GENERAL',
    content: 'Dạ bạn đợi mình 1 lát để mình kiểm tra trên hệ thống cho bạn nhé.',
  },

  // ĐƠN HÀNG
  {
    title: 'Đang xử lý đơn',
    category: 'ORDER',
    content: 'Dạ mình đã nhận thông tin đơn hàng của bạn. Đơn đang được xử lý và sẽ hoàn tất trong ít phút ạ.',
  },
  {
    title: 'Hướng dẫn nhận account',
    category: 'ORDER',
    content: 'Dạ đơn hàng của bạn đã hoàn tất. Bạn vào mục "Đơn hàng của tôi" ở góc trên bên phải để lấy thông tin tài khoản nhé. Nếu gặp khó khăn gì cứ báo mình ạ.',
  },
  {
    title: 'Hết hàng (Hủy & Hoàn tiền)',
    category: 'ORDER',
    content: 'Bạn ơi sản phẩm này hiện đang tạm hết hàng. Mình xin phép hủy đơn và hoàn tiền lại vào ví trên web cho bạn nhé. Thành thật xin lỗi bạn vì sự bất tiện này!',
  },

  // THANH TOÁN
  {
    title: 'Hướng dẫn nạp tiền',
    category: 'PAYMENT',
    content: 'Dạ để nạp tiền, bạn vào mục Nạp Tiền -> Chọn ngân hàng -> Quét mã QR kèm nội dung chuyển khoản chính xác để hệ thống tự cộng tiền nhé.',
  },
  {
    title: 'Chậm cộng tiền',
    category: 'PAYMENT',
    content: 'Dạ hiện tại hệ thống ngân hàng đang phản hồi hơi chậm. Bạn gửi cho mình hình bill chuyển khoản thành công để mình cộng tiền thủ công cho bạn luôn nhé!',
  },

  // KẾT THÚC
  {
    title: 'Cảm ơn',
    category: 'CLOSING',
    content: 'Dạ cảm ơn bạn đã tin tưởng ủng hộ. Chúc bạn một ngày vui vẻ và có trải nghiệm tuyệt vời!',
  },
  {
    title: 'Đóng hỗ trợ',
    category: 'CLOSING',
    content: 'Nếu không còn câu hỏi nào khác, mình xin phép được đóng cuộc trò chuyện nhé. Khi cần hỗ trợ thêm cứ nhắn lại ạ!',
  }
];

async function main() {
  console.log('Xóa các tin nhắn nhanh cũ (nếu có)...');
  await prisma.chatQuickReply.deleteMany({});
  
  console.log('Đang chèn 10 mẫu câu nhắn tin nhanh...');
  for (const template of quickReplies) {
    await prisma.chatQuickReply.create({
      data: template,
    });
  }
  
  console.log('✅ Hoàn tất! 10 mẫu câu đã được thêm vào Database thành công.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
