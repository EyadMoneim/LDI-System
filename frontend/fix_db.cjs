const { Client } = require('pg');

async function fixDb() {
  const client = new Client({
    connectionString: 'postgres://neondb_owner:npg_A5bULMHkz4vW@ep-twilight-tooth-atyw2qhd-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require'
  });

  try {
    await client.connect();
    
    console.log("Updating developer user to DEVELOPER role...");
    await client.query("UPDATE users SET role = 'DEVELOPER' WHERE username = 'developer'");
    
    console.log("Ensuring ADMIN_PLUS_PLUS has SYSTEM_SETTINGS permission...");
    await client.query("INSERT INTO role_permissions (role_name, permission_name) VALUES ('ADMIN_PLUS_PLUS', 'SYSTEM_SETTINGS') ON CONFLICT DO NOTHING");
    
    console.log("DB Fixed successfully.");
  } catch (err) {
    console.error("DB fix failed:", err);
  } finally {
    await client.end();
  }
}

fixDb();
