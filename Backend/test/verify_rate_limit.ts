import axios from 'axios';

const API_URL = 'http://localhost:3001/api/v1';

async function main() {
    try {
        const res = await axios.get(`${API_URL}/health`); // Try health check
        console.log('Headers:', {
            limit: res.headers['x-ratelimit-limit'],
            remaining: res.headers['x-ratelimit-remaining'],
            reset: res.headers['x-ratelimit-reset'],
            retryAfter: res.headers['retry-after']
        });
    } catch (error: any) {
        if (error.response) {
            console.log('Headers:', {
                limit: error.response.headers['x-ratelimit-limit'],
                remaining: error.response.headers['x-ratelimit-remaining'],
                reset: error.response.headers['x-ratelimit-reset'],
                retryAfter: error.response.headers['retry-after']
            });
        } else {
            console.error(error.message);
        }
    }
}

main();
