const axios = require('axios');

async function testUpdateUser() {
  try {
    const loginRes = await axios.post('http://localhost:8080/api/v1/auth/login', {
      username: 'developer',
      password: 'dev123!'
    });
    const token = loginRes.data.data.accessToken;

    const res = await axios.put('http://localhost:8080/api/v1/users/7', { 
        fullName: 'Admin User Edited',
        email: 'admin@eventms.ldi.com',
        role: 'ADMIN',
        active: true
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Success:", res.data);
  } catch (err) {
    console.error("Error:", err.response ? err.response.data : err.message);
  }
}

testUpdateUser();
