const { Client } = require('pg'); 
const client = new Client({
  connectionString: 'postgres://neondb_owner:npg_A5bULMHkz4vW@ep-twilight-tooth-atyw2qhd-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require'
}); 

async function fix() {
  await client.connect();
  try {
    await client.query("INSERT INTO role_permissions (role_name, permission_name) VALUES ('OC', 'DASHBOARD') ON CONFLICT DO NOTHING;");
    await client.query("INSERT INTO role_permissions (role_name, permission_name) VALUES ('OC', 'ANALYTICS_READ') ON CONFLICT DO NOTHING;");
    console.log('Successfully added DASHBOARD and ANALYTICS_READ to OC permissions');
  } catch(e) {
    console.error(e);
  } finally {
    await client.end();
  }
}

fix();
