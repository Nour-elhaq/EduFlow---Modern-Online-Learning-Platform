const axios = require('axios');

const testHomeEndpoint = async () => {
    try {
        console.log('Fetching http://localhost:5000/api/pages/home ...');
        const res = await axios.get('http://localhost:5000/api/pages/home');
        console.log('Status:', res.status);
        console.log('Title:', res.data.title);
        console.log('Content Snippet:', res.data.content.substring(0, 50));
    } catch (error) {
        console.error('Fetch Failed:', error.response?.status, error.message);
    }
};

testHomeEndpoint();
