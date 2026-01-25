const axios = require('axios');

async function testLogin() {
    try {
        const response = await axios.post('http://localhost:3001/api/v1/auth/login', {
            email: 'admin@dailyacc247.com',
            password: 'Admin@123'
        });
        console.log('Login Success!');
        console.log(JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.error('Login Failed:', error.response ? error.response.data : error.message);
    }
}

testLogin();
