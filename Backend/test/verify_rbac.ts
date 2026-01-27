import axios from 'axios';

const API_URL = 'http://localhost:3001/api/v1';

async function main() {
    try {
        // 1. Login Key User (Customer)
        console.log('Logging in as Customer (user1)...');
        try {
            const userLogin = await axios.post(`${API_URL}/auth/login`, {
                email: 'user1@test.com',
                password: 'Admin@123',
            });
            const userToken = userLogin.data.data.accessToken;

            // 2. Access Admin API
            console.log('Attempting Admin API as Customer...');
            try {
                await axios.get(`${API_URL}/products/admin/all`, {
                    headers: { Authorization: `Bearer ${userToken}` },
                });
                console.error('FAILED: Customer was able to access Admin API!');
            } catch (error: any) {
                if (error.response && error.response.status === 403) {
                    console.log('SUCCESS: Customer was denied access (403).');
                } else {
                    console.error('UNEXPECTED ERROR:', error.message);
                }
            }
        } catch (e: any) {
            console.error('Login failed for user1:', e.message);
        }

        // 3. Login Admin
        console.log('Logging in as Admin...');
        try {
            const adminLogin = await axios.post(`${API_URL}/auth/login`, {
                email: 'admin@dailyacc247.com',
                password: 'Admin@123',
            });
            const adminToken = adminLogin.data.data.accessToken;

            // 4. Access Admin API
            console.log('Attempting Admin API as Admin...');
            const res = await axios.get(`${API_URL}/products/admin/all`, {
                headers: { Authorization: `Bearer ${adminToken}` },
            });

            if (res.status === 200) {
                console.log('SUCCESS: Admin access granted.');
            } else {
                console.error('FAILED: Admin access issue:', res.status);
            }
        } catch (e: any) {
            console.error('Login failed for admin:', e.message);
        }

    } catch (error: any) {
        console.error('Global Error:', error.message);
    }
}

main();
