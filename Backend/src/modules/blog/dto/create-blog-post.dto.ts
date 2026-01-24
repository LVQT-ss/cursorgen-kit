export class CreateBlogPostDto {
    titleVi: string;
    titleEn: string;
    slugVi: string;
    slugEn: string;
    contentVi: string;
    contentEn: string;
    excerptVi?: string;
    excerptEn?: string;
    thumbnail?: string;
    categoryId: string;
    isPublished?: boolean;
    tags?: string[];
}
