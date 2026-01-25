import { z } from 'zod';

export const LoginSchema = z.object({
    email: z.string().email('Email không hợp lệ'),
    password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
});

export const RegisterSchema = z.object({
    email: z.string().email('Email không hợp lệ'),
    password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
    fullName: z.string().min(2, 'Tên hiển thị phải có ít nhất 2 ký tự'),
    phone: z.string().regex(/^[0-9]{10}$/, 'Số điện thoại không hợp lệ').optional(),
});

export type LoginFormData = z.infer<typeof LoginSchema>;
export type RegisterFormData = z.infer<typeof RegisterSchema>;
