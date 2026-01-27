
import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const API_URL = 'http://localhost:3001/api/v1';
const prisma = new PrismaClient();

async function main() {
    console.log('--- 🛠️ Backend Product Creation Verification ---');

    console.log('1. Logging in as Admin...');
    let token = '';
    try {
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@dailyacc247.com',
            password: 'Admin@123'
        });
        token = loginRes.data.data.accessToken;
        console.log('✅ Login Successful');
    } catch (error: any) {
        console.error('❌ Login Failed:', error.response?.data || error.message);
        return;
    }

    console.log('\n2. Fetching Category...');
    let categoryId = '';
    try {
        // Fetch categories from API
        const catRes = await axios.get(`${API_URL}/categories`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const categories = catRes.data.data;
        if (!categories || categories.length === 0) {
            console.error('❌ No categories found in API response. Cannot proceed.');
            console.log('Response Data:', JSON.stringify(catRes.data, null, 2));
            return;
        }

        categoryId = categories[0].id;
        console.log(`✅ Category Found: ${categories[0].nameVi || categories[0].name} (ID: ${categoryId})`);
    } catch (error: any) {
        console.error('❌ Fetch Categories Failed:', error.response?.data || error.message);
        return;
    }

    console.log('\n3. Creating Product (Strict DTO Compliance)...');

    // Minimal Valid Payload based on CreateProductDto
    // NO 'sku', NO 'slugVi/slugEn'
    const payload = {
        nameVi: "Sản phẩm Backend Test " + Date.now(),
        nameEn: "Backend Test Product " + Date.now(),
        price: 50000,
        categoryId: categoryId,
        type: "GAME_ACCOUNT", // Default in DTO but explicit here
        descriptionVi: "Test created via script",
        descriptionEn: "Test created via script",
        stockCount: 1,
        // sku: "SHOULD_FAIL", // Uncomment to test blacklist
    };

    try {
        const createRes = await axios.post(`${API_URL}/products`, payload, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Product Created Successfully!');
        console.log('>> Product ID:', createRes.data.data.id);
        console.log('>> SKU (Generated):', createRes.data.data.sku);
    } catch (error: any) {
        console.error('❌ Product Creation Failed 400/500:');
        console.error(JSON.stringify(error.response?.data || error.message, null, 2));
    }
}

main()
    .finally(async () => {
        await prisma.$disconnect();
    });
