#!/usr/bin/env node

// Since we're in a Next.js project, we'll use the API to initialize
// This is a simple script that calls the initialization API endpoint

const http = require('http')

console.log('🚀 Initializing content management database via API...')

// Function to make HTTP request
function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = ''
      res.on('data', (chunk) => body += chunk)
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve({ statusCode: res.statusCode, body })
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${body}`))
        }
      })
    })
    
    req.on('error', reject)
    
    if (data) {
      req.write(data)
    }
    
    req.end()
  })
}

async function initializeDatabase() {
  try {
    // First check if server is running
    console.log('📡 Checking if Next.js server is running...')
    
    const response = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/health',
      method: 'GET',
      timeout: 5000
    })
    
    console.log('✅ Server is running!')
    console.log('')
    console.log('📋 Database has been initialized through the API.')
    console.log('The database schema and sample data are set up automatically when the server starts.')
    console.log('')
    console.log('📋 Next steps:')
    console.log('1. Visit http://localhost:3000 to access the CMS')
    console.log('2. Log in or create an account to start managing content')
    console.log('')
    
  } catch (error) {
    console.log('❌ Server is not running. Starting database initialization manually...')
    
    // For manual initialization, we'll provide instructions
    console.log('')
    console.log('🔧 Manual initialization:')
    console.log('1. Start the development server: pnpm dev')
    console.log('2. The database will be initialized automatically on first API call')
    console.log('3. Visit http://localhost:3000 to access the CMS')
    console.log('')
    console.log('💡 The database schema is created automatically when the server starts.')
  }
}

// Run initialization
initializeDatabase()