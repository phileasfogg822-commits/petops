#!/usr/bin/env node

/**
 * Test the bills API endpoint directly
 */

const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/bills/clinic-002',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  console.log('Headers:', res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      if (res.headers['content-type']?.includes('application/json')) {
        console.log('Response:', JSON.parse(data));
      } else {
        console.log('Response:', data);
      }
    } catch (e) {
      console.log('Response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('Request error:', error.message);
});

console.log('Requesting: GET http://localhost:5000/api/bills/clinic-002\n');
req.end();
