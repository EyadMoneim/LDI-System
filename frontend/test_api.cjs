const axios = require('axios');

async function testApi() {
  try {
    const api = axios.create({
      baseURL: 'http://localhost:8080/api/v1',
      headers: { 'Content-Type': 'application/json' },
    });

    console.log("Logging in...");
    const loginRes = await api.post('/auth/login', {
      username: 'developer',
      password: 'dev123!'
    });
    
    console.log("Login Res:", loginRes.data);
    const token = loginRes.data.data.accessToken;
    console.log("Got token:", token ? token.substring(0, 10) + "..." : "No token found");
    
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    console.log("Fetching roles...");
    try {
      const rolesRes = await api.get('/settings/roles');
      console.log("Roles SUCCESS");
    } catch(e) {
      console.log("Roles FAILED:", e.response ? e.response.data : e.message);
    }

    console.log("Fetching permissions...");
    try {
      const permsRes = await api.get('/settings/permissions');
      console.log("Permissions SUCCESS");
    } catch(e) {
      console.log("Permissions FAILED:", e.response ? e.response.data : e.message);
    }

    console.log("Fetching settings...");
    try {
      const settingsRes = await api.get('/settings');
      console.log("Settings SUCCESS:", JSON.stringify(settingsRes.data, null, 2));
    } catch(e) {
      console.log("Settings FAILED:", e.response ? e.response.data : e.message);
    }

    console.log("Updating settings...");
    try {
      const updateRes = await api.put('/settings', {
        systemName: "LDI System New",
        organization: "LDI",
        language: "English",
        timezone: "Africa/Cairo",
        dateFormat: "DD/MM/YYYY",
        maintenanceMode: false
      });
      console.log("Update Settings SUCCESS:", JSON.stringify(updateRes.data, null, 2));
    } catch(e) {
      console.log("Update Settings FAILED:", e.response ? e.response.data : e.message);
    }
  } catch (err) {
    console.error("Test script failed:", err.message);
  }
}

testApi();
