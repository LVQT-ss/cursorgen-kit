import { Metadata } from 'next';
import { productsApi } from '@/lib/api/products.api';
import { ProductPageContent } from './ProductPageContent';

type Props = {
    params: Promise<{ slug: string }>
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    // This is a "hack" for the mock since we can't directly call async server logic 
    // without a real backend or properly set up server actions. 
    // For now we will await the client-side compatible API which returns mock data mostly.
    const { data } = await productsApi.getProductBySlug(slug);

    if (!data) {
        return {
            title: 'Product Not Found',
        };
    }

    return {
        title: data.name,
        description: data.description?.substring(0, 160) || 'View this premium account details.',
        openGraph: {
            title: data.name,
            images: [data.thumbnail],
        },
    };
}

export default async function ProductPage({ params }: Props) {
    const { slug } = await params;
    return <ProductPageContent slug={slug} />;
}
