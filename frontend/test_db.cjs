const { Client } = require('pg');

async function testDb() {
  const client = new Client({
    connectionString: 'postgres://neondb_owner:npg_A5bULMHkz4vW@ep-twilight-tooth-atyw2qhd-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require'
  });

  try {
    await client.connect();
    
    console.log("--- USERS ---");
    const usersRes = await client.query("SELECT id, username, role FROM users");
    console.table(usersRes.rows);

    console.log("\n--- ROLES ---");
    const rolesRes = await client.query("SELECT id, name FROM roles");
    console.table(rolesRes.rows);

    console.log("\n--- ROLE PERMISSIONS ---");
    const permsRes = await client.query("SELECT role_name, permission_name FROM role_permissions");
    console.table(permsRes.rows);

  } catch (err) {
    console.error("DB test failed:", err);
  } finally {
    await client.end();
  }
}

testDb();
