import axios from 'axios';

const API_URL = 'http://localhost:3001/api/v1';

async function main() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'user1@test.com',
            password: 'Admin@123',
        });
        const { accessToken } = loginRes.data.data;
        console.log('Logged in. Token:', accessToken.substring(0, 20) + '...');

        // 2. Create Order
        console.log('Creating Order...');
        const orderPayload = {
            items: [
                {
                    productId: 'product-id-placeholder', // Need a valid ID. I'll search for one first if possible, or use a known one.
                    // Wait, seed creates 'LOL-GOLD-001'. Let's find it.
                    productName: 'LOL Gold Account',
                    productSku: 'LOL-GOLD-001',
                    quantity: 1,
                    unitPrice: 500000,
                    totalPrice: 500000
                }
            ],
            paymentMethod: 'WALLET',
            subtotal: 500000,
            total: 500000,
            note: 'Debug Order'
        };

        // Search for 'LOL' to get any product
        const productsRes = await axios.get(`${API_URL}/products?limit=1&search=LOL`);
        if (productsRes.data.data.length > 0) {
            const prod = productsRes.data.data[0];
            orderPayload.items[0].productId = prod.id;
            orderPayload.items[0].productName = prod.nameVi;
            console.error('Found product:', prod.id, prod.nameVi);
        } else {
            console.error('Product not found, using placeholder');
        }

        console.error('Payload Being Sent:', JSON.stringify(orderPayload, null, 2));
        const orderRes = await axios.post(`${API_URL}/orders`, orderPayload, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });

        console.log('Order Created Success:', orderRes.data);

    } catch (error: any) {
        if (error.response) {
            console.error('Request Failed:', error.response.status);
            console.error('Error Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error Message:', error.message);
            console.error('Error Code:', error.code ? error.code : 'No code');
            if (error.cause) console.error('Cause:', error.cause);
        }
    }
}

main();
