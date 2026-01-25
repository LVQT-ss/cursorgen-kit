import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from '../../database/prisma.service';
import { CryptoService } from '../../common/crypto/crypto.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

const mockPrismaService = {
    product: {
        findMany: jest.fn(),
        count: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
    category: {
        findUnique: jest.fn(),
    },
};

const mockCryptoService = {
    encrypt: jest.fn((val) => `encrypted_${val}`),
    decrypt: jest.fn((val) => val.replace('encrypted_', '')),
};

describe('ProductsService', () => {
    let service: ProductsService;
    let prisma: typeof mockPrismaService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ProductsService,
                { provide: PrismaService, useValue: mockPrismaService },
                { provide: CryptoService, useValue: mockCryptoService },
            ],
        }).compile();

        service = module.get<ProductsService>(ProductsService);
        prisma = module.get(PrismaService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('findAll', () => {
        it('should return a paginated list of products', async () => {
            const mockProducts = [{ id: '1', nameVi: 'Test' }];
            const mockTotal = 1;

            prisma.product.findMany.mockResolvedValue(mockProducts);
            prisma.product.count.mockResolvedValue(mockTotal);

            const result = await service.findAll({ page: 1, limit: 10, skip: 0, take: 10 } as any);

            expect(result).toEqual({
                data: mockProducts,
                meta: {
                    page: 1,
                    limit: 10,
                    total: 1,
                    totalPages: 1,
                },
            });
            expect(prisma.product.findMany).toHaveBeenCalled();
        });
    });

    describe('create', () => {
        it('should create a product if slug is unique', async () => {
            const dto: any = {
                nameVi: 'Test Product',
                nameEn: 'Test Product',
                categoryId: 'cat-1',
                price: 1000,
            };

            prisma.product.findFirst.mockResolvedValue(null); // No existing slug
            prisma.category.findUnique.mockResolvedValue({ id: 'cat-1' }); // Category exists
            prisma.product.create.mockResolvedValue({ id: 'prod-1', ...dto });

            const result = await service.create(dto);

            expect(result).toHaveProperty('id', 'prod-1');
            expect(prisma.product.create).toHaveBeenCalled();
        });

        it('should throw ConflictException if slug exists', async () => {
            const dto: any = { nameVi: 'Duplicate' };

            prisma.product.findFirst.mockResolvedValue({ id: 'existing' });

            await expect(service.create(dto)).rejects.toThrow('Product slug already exists');
        });
    });
});
