const axios = require('axios');

async function testOCLogin() {
  try {
    const loginRes = await axios.post('http://localhost:8080/api/v1/auth/login', {
      username: 'oc_user',
      password: 'oc123!'
    });
    console.log("Success:", loginRes.data);
  } catch (err) {
    console.error("Error:", err.response ? err.response.data : err.message);
  }
}

testOCLogin();
