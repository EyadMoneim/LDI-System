const axios = require('axios');

async function testCreateUser() {
  try {
    const loginRes = await axios.post('http://localhost:8080/api/v1/auth/login', {
      username: 'developer',
      password: 'dev123!'
    });
    const token = loginRes.data.data.accessToken;

    const res = await axios.post('http://localhost:8080/api/v1/users', {
        username: 'new_test_user2',
        fullName: 'New Test User',
        email: 'test2@eventms.ldi.com',
        password: 'password123',
        role: 'ADMIN'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Success:", res.data);
  } catch (err) {
    if (err.response) {
      console.log("Error status:", err.response.status);
      console.log("Error data:", JSON.stringify(err.response.data, null, 2));
    } else {
      console.error("Error:", err.message);
    }
  }
}

testCreateUser();
