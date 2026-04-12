const { mockDb, persistDb } = require('./src/lib/models');
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(process.cwd(), 'src', 'lib', 'db.json');

async function testPersistence() {
  console.log('--- Testing Persistence ---');
  
  // 1. Clear existing file if any
  if (fs.existsSync(DB_FILE)) fs.unlinkSync(DB_FILE);
  
  // 2. Add an OTP
  const testEmail = 'test-persistence@example.com';
  const testCode = '999999';
  const testExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  
  mockDb.otps.push({ email: testEmail, code: testCode, expiresAt: testExpiry });
  console.log('Added test OTP:', testEmail);
  
  // 3. Persist
  persistDb();
  
  if (fs.existsSync(DB_FILE)) {
    console.log('db.json created successfully.');
    const content = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    const found = content.otps.find(o => o.email === testEmail);
    if (found) {
      console.log('OTP found in db.json!');
    } else {
      console.error('OTP NOT found in db.json!');
    }
  } else {
    console.error('db.json NOT created!');
  }
}

testPersistence();
