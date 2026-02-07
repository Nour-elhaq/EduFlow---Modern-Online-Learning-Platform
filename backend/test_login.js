const axios = require('axios');

const testLogin = async () => {
    try {
        console.log('Attempting login with admin@example.com / password123');
        const res = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'admin@example.com',
            password: 'password123'
        });
        console.log('Login Success:', res.data.token ? 'Token Received' : 'No Token');
    } catch (error) {
        console.error('Login Failed Status:', error.response?.status);
        console.error('Login Failed Message:', error.response?.data);
    }
};

testLogin();
