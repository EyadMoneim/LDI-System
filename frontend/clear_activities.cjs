const { Client } = require('pg');

async function clearActivities() {
  const client = new Client({
    connectionString: 'postgres://neondb_owner:npg_A5bULMHkz4vW@ep-twilight-tooth-atyw2qhd-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require'
  });

  try {
    await client.connect();
    
    console.log("Deleting activity attendance records...");
    await client.query("DELETE FROM activity_attendance");
    
    console.log("Deleting all activities...");
    await client.query("DELETE FROM activities");
    
    console.log("Activities cleared successfully!");
  } catch (err) {
    console.error("Failed to clear activities:", err);
  } finally {
    await client.end();
  }
}

clearActivities();
