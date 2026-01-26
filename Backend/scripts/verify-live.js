const axios = require('axios');

const API_URL = 'http://localhost:3001/api/v1';

async function run() {
    console.log('🚀 Starting Live Verification Check...');

    try {
        // 1. Login as Admin
        console.log('\n🔐 1. Authenticating as Admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@dailyacc247.com',
            password: 'Admin@123'
        });
        // Handle wrapper vs direct
        const data = loginRes.data.data || loginRes.data;
        const token = data.accessToken || data.tokens?.access;

        if (!token) {
            console.error('Login Response:', JSON.stringify(loginRes.data, null, 2));
            throw new Error('No access token found in response');
        }
        console.log('✅ Login Successful!');

        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };

        // 2. Test User Management
        console.log('\n👥 2. Testing User Management...');
        const usersRes = await axios.get(`${API_URL}/users/admin/list?limit=5`, config);
        // Debug users response
        // console.log('Users Response:', JSON.stringify(usersRes.data, null, 2));

        const usersList = usersRes.data.data?.data || usersRes.data.data || usersRes.data;

        console.log(`✅ Fetched ${usersList.length} users successfully.`);
        if (usersList.length > 0) {
            console.log(`   Sample User: ${usersList[0].email} (${usersList[0].role})`);
        }

        // 3. Test Blog Management
        console.log('\n📰 3. Testing Blog Management...');

        // 3.1 Create Category (if needed) - seeding should have done this, but let's check
        // Skipping category check, assuming seeded. Using a potential ID/Slug or just creating post without if optional? Requires Category.
        // Let's create a temp category first to be safe, or just list categories.
        // There is no admin category API exposed in audit? docs said "Blog Category" in Schema.
        // Let's try creating a post directly. If it fails due to category, we'll know.
        // Actually, seed data usually has "news".

        // Get Categories first
        const catsRes = await axios.get(`${API_URL}/categories`, config); // This might be Product Categories?
        // Blog categories endpoint? /blog/categories
        const blogCatsRes = await axios.get(`${API_URL}/blog/categories`, config);
        let categoryId = blogCatsRes.data[0]?.id;

        if (!categoryId) {
            console.log('⚠️ No blog categories found. Cannot test Post creation safely.');
        } else {
            console.log(`   Using Blog Category: ${blogCatsRes.data[0].nameVi}`);

            // 3.2 Create Post
            const postData = {
                titleVi: 'Test Post Live ' + Date.now(),
                slugVi: 'test-post-live-' + Date.now(),
                contentVi: 'This is a test post from the verification script.',
                isPublished: true,
                categoryId: categoryId
            };

            const createRes = await axios.post(`${API_URL}/blog/admin/posts`, postData, config);
            console.log('✅ Created Blog Post:', createRes.data.id);

            // 3.3 Delete Post
            await axios.delete(`${API_URL}/blog/admin/posts/${createRes.data.id}`, config);
            console.log('✅ Deleted Blog Post (Cleanup)');
        }

        // 4. Test Orders Admin Access
        console.log('\n📦 4. Testing Order Admin Access...');
        const ordersRes = await axios.get(`${API_URL}/orders/admin/all?limit=1`, config);
        console.log(`✅ Accessed Admin Orders List. Found ${ordersRes.data.data.length} orders.`);

        console.log('\n✨ LIVE VERIFICATION COMPLETED SUCCESSFULLY! ✨');

    } catch (error) {
        console.error('\n❌ VERIFICATION FAILED');
        if (error.response) {
            console.error(`   Status: ${error.response.status}`);
            console.error(`   Data:`, error.response.data);
        } else {
            console.error(`   Error:`, error.message);
        }
    }
}

run();
