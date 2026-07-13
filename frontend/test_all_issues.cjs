const axios = require('axios');

async function testOCLogin() {
  try {
    const res = await axios.post('http://localhost:8080/api/v1/auth/login', {
      username: 'oc_user',
      password: 'oc123!'
    });
    console.log("OC Login SUCCESS:");
    console.log("  user:", JSON.stringify(res.data.data.user, null, 2));
    console.log("  permissions:", res.data.data.user.permissions);
  } catch (err) {
    console.log("OC Login FAILED:");
    if (err.response) {
      console.log("  status:", err.response.status);
      console.log("  data:", JSON.stringify(err.response.data, null, 2));
    } else {
      console.log("  error:", err.message);
    }
  }
}

async function testDevLogin() {
  try {
    const res = await axios.post('http://localhost:8080/api/v1/auth/login', {
      username: 'developer',
      password: 'dev123!'
    });
    const token = res.data.data.accessToken;
    console.log("\nDeveloper Login SUCCESS");
    console.log("  permissions:", res.data.data.user.permissions);

    // Test getRoles
    console.log("\n--- Testing getRoles ---");
    const rolesRes = await axios.get('http://localhost:8080/api/v1/settings/roles', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("  getRoles response:", JSON.stringify(rolesRes.data, null, 2));

    // Test getUsers  
    console.log("\n--- Testing getUsers ---");
    const usersRes = await axios.get('http://localhost:8080/api/v1/users', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("  getUsers status:", usersRes.status);
    console.log("  getUsers first user:", JSON.stringify(usersRes.data.data?.[0] || usersRes.data, null, 2).substring(0, 200));

    // Test createUser
    console.log("\n--- Testing createUser ---");
    try {
      const createRes = await axios.post('http://localhost:8080/api/v1/users', {
        username: 'test_user_' + Date.now(),
        fullName: 'Test User',
        email: 'test' + Date.now() + '@test.com',
        password: 'test123!',
        role: 'ADMIN'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log("  createUser SUCCESS:", createRes.data.message);
    } catch(e) {
      console.log("  createUser FAILED:", e.response?.status, JSON.stringify(e.response?.data));
    }

    // Test updateUser (update user id 1)
    console.log("\n--- Testing updateUser ---");
    try {
      const updateRes = await axios.put('http://localhost:8080/api/v1/users/1', {
        fullName: 'System Developer Updated'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log("  updateUser SUCCESS:", updateRes.data.message);
    } catch(e) {
      console.log("  updateUser FAILED:", e.response?.status, JSON.stringify(e.response?.data));
    }

  } catch (err) {
    console.log("Developer Login FAILED:", err.response?.status, err.response?.data);
  }
}

async function main() {
  await testOCLogin();
  await testDevLogin();
}

main();
