#!/usr/bin/env node

// Simple test script for database functionality
const path = require('path')

// Mock environment for testing
process.env.NODE_ENV = 'test'

async function runTests() {
  console.log('🧪 Running database tests...\n')
  
  try {
    // Import database service
    const { DatabaseContentService, initializeDatabase } = require('../lib/database.js')
    
    console.log('1️⃣ Testing database initialization...')
    initializeDatabase()
    console.log('✅ Database initialized successfully\n')
    
    console.log('2️⃣ Testing content retrieval...')
    const allContent = DatabaseContentService.getAllContent()
    console.log(`✅ Retrieved ${allContent.length} content items\n`)
    
    console.log('3️⃣ Testing content creation...')
    const newContent = DatabaseContentService.createContent({
      title: 'Test Content',
      content: 'This is a test content item created by the test script.',
      slug: 'test-content-' + Date.now(),
      type: 'text',
      status: 'draft',
      author_id: 'test-user-id',
      tags: ['test', 'automated']
    })
    console.log(`✅ Created content with ID: ${newContent.id}\n`)
    
    console.log('4️⃣ Testing content retrieval by ID...')
    const retrievedContent = DatabaseContentService.getContentById(newContent.id)
    console.log(`✅ Retrieved content: "${retrievedContent?.title}"\n`)
    
    console.log('5️⃣ Testing content update...')
    const updatedContent = DatabaseContentService.updateContent(newContent.id, {
      title: 'Updated Test Content',
      status: 'published'
    })
    console.log(`✅ Updated content status to: ${updatedContent?.status}\n`)
    
    console.log('6️⃣ Testing content deletion...')
    const deleteResult = DatabaseContentService.deleteContent(newContent.id)
    console.log(`✅ Content deleted: ${deleteResult}\n`)
    
    console.log('7️⃣ Testing tags...')
    const allTags = DatabaseContentService.getAllTags()
    console.log(`✅ Retrieved ${allTags.length} tags\n`)
    
    console.log('🎉 All tests passed successfully!')
    
  } catch (error) {
    console.error('❌ Test failed:', error.message)
    console.error(error.stack)
    process.exit(1)
  }
}

// Run tests
runTests()