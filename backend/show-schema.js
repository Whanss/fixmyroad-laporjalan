import mysql from 'mysql2/promise';

async function run() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'fixmyroad'
  });
  
  const [reports] = await connection.query('SHOW CREATE TABLE reports');
  const [profiles] = await connection.query('SHOW CREATE TABLE profiles');
  
  console.log(reports[0]['Create Table']);
  console.log('---');
  console.log(profiles[0]['Create Table']);
  
  await connection.end();
}

run().catch(console.error);
