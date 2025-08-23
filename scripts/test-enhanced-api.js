#!/usr/bin/env node

/**
 * Comprehensive test script for Content API Enhancement (Task 1.2)
 * Tests all enhanced functionality including pagination, filtering, bulk operations, and versioning
 */

const BASE_URL = 'http://localhost:3001' // Updated to use the correct port

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
}

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`)
}

function logSuccess(message) {
  log(`✅ ${message}`, colors.green)
}

function logError(message) {
  log(`❌ ${message}`, colors.red)
}

function logInfo(message) {
  log(`ℹ️  ${message}`, colors.blue)
}

function logWarning(message) {
  log(`⚠️  ${message}`, colors.yellow)
}

async function makeRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    })
    
    const data = await response.json()
    return { response, data, status: response.status }
  } catch (error) {
    logError(`Request failed: ${error.message}`)
    return { error: error.message }
  }
}

// Test data
const testContent = {
  title: 'Enhanced API Test Content',
  content: '<h1>Testing Enhanced API</h1><p>This content tests the enhanced API features including validation, filtering, and bulk operations.</p>',
  type: 'html',
  status: 'draft',
  tags: ['test', 'api', 'enhancement'],
  excerpt: 'Testing enhanced API features',
  seo_title: 'Enhanced API Test',
  seo_description: 'Testing the enhanced content management API'
}

const testContent2 = {
  title: 'Second Test Content',
  content: 'This is plain text content for testing purposes.',
  type: 'text',
  status: 'published',
  tags: ['test', 'content'],
  excerpt: 'Second test content'
}

let createdContentIds = []

async function testBasicContentOperations() {
  log('\n📝 Testing Basic Content Operations', colors.bold)
  
  // Test content creation with validation
  logInfo('Testing content creation with validation...')
  const { data: createResponse, status: createStatus } = await makeRequest(`${BASE_URL}/api/content`, {
    method: 'POST',
    body: JSON.stringify(testContent)
  })
  
  if (createStatus === 200 && createResponse.success) {
    logSuccess('Content created successfully')
    createdContentIds.push(createResponse.data.id)
    logInfo(`Created content ID: ${createResponse.data.id}`)
  } else {
    logError(`Content creation failed: ${JSON.stringify(createResponse)}`)
    return false
  }
  
  // Test validation errors
  logInfo('Testing validation errors...')
  const { data: invalidResponse, status: invalidStatus } = await makeRequest(`${BASE_URL}/api/content`, {
    method: 'POST',
    body: JSON.stringify({ title: '', content: '' }) // Invalid data
  })
  
  if (invalidStatus === 400 && invalidResponse.validation) {
    logSuccess('Validation errors properly caught')
  } else {
    logWarning('Validation error handling may not be working correctly')
  }
  
  // Create second content item
  const { data: create2Response, status: create2Status } = await makeRequest(`${BASE_URL}/api/content`, {
    method: 'POST',
    body: JSON.stringify(testContent2)
  })
  
  if (create2Status === 200 && create2Response.success) {
    createdContentIds.push(create2Response.data.id)
    logInfo(`Created second content ID: ${create2Response.data.id}`)
  }
  
  return true
}

async function testEnhancedFiltering() {
  log('\n🔍 Testing Enhanced Filtering', colors.bold)
  
  // Test basic filtering
  logInfo('Testing status filtering...')
  const { data: statusResponse } = await makeRequest(`${BASE_URL}/api/content?status=draft`)
  
  if (statusResponse.success && statusResponse.data.some(item => item.status === 'draft')) {
    logSuccess('Status filtering works')
  } else {
    logError('Status filtering failed')
  }
  
  // Test tag filtering
  logInfo('Testing tag filtering...')
  const { data: tagResponse } = await makeRequest(`${BASE_URL}/api/content?tag=test`)
  
  if (tagResponse.success && tagResponse.data.some(item => item.tags.includes('test'))) {
    logSuccess('Tag filtering works')
  } else {
    logError('Tag filtering failed')
  }
  
  // Test multiple tags (AND operation)
  logInfo('Testing multiple tags AND filtering...')
  const { data: tagsAndResponse } = await makeRequest(`${BASE_URL}/api/content?tags=test,api`)
  
  if (tagsAndResponse.success) {
    logSuccess('Multiple tags AND filtering works')
  } else {
    logError('Multiple tags AND filtering failed')
  }
  
  // Test search functionality
  logInfo('Testing search functionality...')
  const { data: searchResponse } = await makeRequest(`${BASE_URL}/api/content?search=Enhanced&status=all`)
  
  if (searchResponse.success && searchResponse.data.some(item => 
    item.title.includes('Enhanced') || item.content.includes('Enhanced')
  )) {
    logSuccess('Search functionality works')
  } else {
    logWarning('Search functionality may not be working - no matching content found')
  }
  
  // Test pagination
  logInfo('Testing pagination...')
  const { data: paginationResponse } = await makeRequest(`${BASE_URL}/api/content?limit=1&offset=0`)
  
  if (paginationResponse.success && paginationResponse.count <= 1 && paginationResponse.pagination) {
    logSuccess('Pagination works')
    logInfo(`Total count: ${paginationResponse.totalCount}, Returned: ${paginationResponse.count}`)
  } else {
    logError('Pagination failed')
  }
  
  // Test sorting
  logInfo('Testing sorting...')
  const { data: sortResponse } = await makeRequest(`${BASE_URL}/api/content?sortBy=title&sortOrder=asc`)
  
  if (sortResponse.success && sortResponse.data.length > 1) {
    const titles = sortResponse.data.map(item => item.title)
    const sortedTitles = [...titles].sort()
    if (JSON.stringify(titles) === JSON.stringify(sortedTitles)) {
      logSuccess('Sorting works correctly')
    } else {
      logWarning('Sorting may not be working correctly')
    }
  } else {
    logInfo('Not enough content to test sorting')
  }
}

async function testBulkOperations() {
  log('\n📦 Testing Bulk Operations', colors.bold)
  
  if (createdContentIds.length < 2) {
    logWarning('Not enough content items to test bulk operations')
    return
  }
  
  // Test bulk status update
  logInfo('Testing bulk status update...')
  const { data: bulkStatusResponse, status: bulkStatusStatus } = await makeRequest(`${BASE_URL}/api/content/bulk`, {
    method: 'PATCH',
    body: JSON.stringify({
      ids: createdContentIds,
      status: 'published'
    })
  })
  
  if (bulkStatusStatus === 200 && bulkStatusResponse.success) {
    logSuccess(`Bulk status update: ${bulkStatusResponse.summary.succeeded} items updated`)
  } else {
    logError(`Bulk status update failed: ${JSON.stringify(bulkStatusResponse)}`)
  }
  
  // Test bulk update operation
  logInfo('Testing bulk update operation...')
  const { data: bulkUpdateResponse, status: bulkUpdateStatus } = await makeRequest(`${BASE_URL}/api/content/bulk`, {
    method: 'POST',
    body: JSON.stringify({
      action: 'update',
      ids: [createdContentIds[0]], // Update just one item
      updates: {
        excerpt: 'Updated via bulk operation'
      }
    })
  })
  
  if (bulkUpdateStatus === 200 && bulkUpdateResponse.success) {
    logSuccess('Bulk update operation works')
  } else {
    logError(`Bulk update operation failed: ${JSON.stringify(bulkUpdateResponse)}`)
  }
  
  // Test validation in bulk operations
  logInfo('Testing bulk operation validation...')
  const { data: invalidBulkResponse, status: invalidBulkStatus } = await makeRequest(`${BASE_URL}/api/content/bulk`, {
    method: 'POST',
    body: JSON.stringify({
      action: 'invalid_action',
      ids: ['invalid']
    })
  })
  
  if (invalidBulkStatus === 400 && invalidBulkResponse.validation) {
    logSuccess('Bulk operation validation works')
  } else {
    logWarning('Bulk operation validation may not be working correctly')
  }
}

async function testVersioning() {
  log('\n📚 Testing Content Versioning', colors.bold)
  
  if (createdContentIds.length === 0) {
    logWarning('No content items to test versioning')
    return
  }
  
  const contentId = createdContentIds[0]
  
  // Test creating a version
  logInfo('Testing version creation...')
  const { data: versionResponse, status: versionStatus } = await makeRequest(
    `${BASE_URL}/api/content/versions/${contentId}`, 
    {
      method: 'POST',
      body: JSON.stringify({
        changeSummary: 'Test version creation'
      })
    }
  )
  
  if (versionStatus === 200 && versionResponse.success) {
    logSuccess(`Version created: v${versionResponse.data.versionNumber}`)
  } else {
    logError(`Version creation failed: ${JSON.stringify(versionResponse)}`)
    return
  }
  
  // Test getting version history
  logInfo('Testing version history retrieval...')
  const { data: historyResponse, status: historyStatus } = await makeRequest(
    `${BASE_URL}/api/content/versions/${contentId}`
  )
  
  if (historyStatus === 200 && historyResponse.success && historyResponse.data.versions.length > 0) {
    logSuccess(`Version history retrieved: ${historyResponse.data.totalVersions} versions`)
  } else {
    logError(`Version history retrieval failed: ${JSON.stringify(historyResponse)}`)
  }
  
  // Test version restoration
  logInfo('Testing version restoration...')
  const { data: restoreResponse, status: restoreStatus } = await makeRequest(
    `${BASE_URL}/api/content/versions/${contentId}/restore/1`, 
    {
      method: 'POST'
    }
  )
  
  if (restoreStatus === 200 && restoreResponse.success) {
    logSuccess(`Version restored to v${restoreResponse.restoredVersion}`)
  } else {
    logError(`Version restoration failed: ${JSON.stringify(restoreResponse)}`)
  }
}

async function testContentBySlug() {
  log('\n🔗 Testing Content by Slug Operations', colors.bold)
  
  // Test getting content by slug
  logInfo('Testing content retrieval by slug...')
  const { data: getResponse, status: getStatus } = await makeRequest(`${BASE_URL}/api/content/enhanced-api-test-content`)
  
  if (getStatus === 200 && getResponse.success) {
    logSuccess('Content retrieval by slug works')
  } else if (getStatus === 404) {
    logInfo('Content not found by slug (expected if not published)')
  } else {
    logError(`Content retrieval by slug failed: ${JSON.stringify(getResponse)}`)
  }
  
  // Test updating content by slug
  if (createdContentIds.length > 0) {
    // First get the content to find its slug
    const { data: allContent } = await makeRequest(`${BASE_URL}/api/content?status=all`)
    
    if (allContent && allContent.success && allContent.data) {
      const testItem = allContent.data.find(item => createdContentIds.includes(item.id))
      
      if (testItem) {
        logInfo(`Testing content update by slug: ${testItem.slug}`)
        const { data: updateResponse, status: updateStatus } = await makeRequest(
          `${BASE_URL}/api/content/${testItem.slug}`, 
          {
            method: 'PUT',
            body: JSON.stringify({
              title: 'Updated via Slug API'
            })
          }
        )
        
        if (updateStatus === 200 && updateResponse.success) {
          logSuccess('Content update by slug works')
        } else {
          logError(`Content update by slug failed: ${JSON.stringify(updateResponse)}`)
        }
      } else {
        logWarning('Could not find test content for slug update test')
      }
    } else {
      logWarning('Could not retrieve content list for slug test')
    }
  }
}

async function cleanup() {
  log('\n🧹 Cleaning up test data', colors.bold)
  
  if (createdContentIds.length > 0) {
    logInfo('Deleting test content...')
    const { data: cleanupResponse, status: cleanupStatus } = await makeRequest(`${BASE_URL}/api/content/bulk`, {
      method: 'POST',
      body: JSON.stringify({
        action: 'delete',
        ids: createdContentIds
      })
    })
    
    if (cleanupStatus === 200 && cleanupResponse.success) {
      logSuccess(`Cleaned up ${cleanupResponse.summary.succeeded} test items`)
    } else {
      logWarning('Cleanup may have failed - manual cleanup may be needed')
    }
  }
}

async function runTests() {
  log(`${colors.bold}🚀 Starting Content API Enhancement Tests${colors.reset}`)
  log(`${colors.blue}Testing against: ${BASE_URL}${colors.reset}`)
  
  try {
    // Test if server is running
    logInfo('Checking if server is running...')
    const { data: healthResponse, error } = await makeRequest(`${BASE_URL}/api/health`)
    
    if (error) {
      logError(`Server not accessible: ${error}`)
      logError('Please start the development server with: npm run dev')
      return
    }
    
    if (healthResponse.success) {
      logSuccess('Server is running')
    } else {
      logWarning('Server responding but health check failed')
    }
    
    // Run all tests
    const success = await testBasicContentOperations()
    if (!success) {
      logError('Basic operations failed, skipping other tests')
      return
    }
    
    await testEnhancedFiltering()
    await testBulkOperations()
    await testVersioning()
    await testContentBySlug()
    
    // Cleanup
    await cleanup()
    
    log(`\n${colors.green}${colors.bold}✅ All tests completed!${colors.reset}`)
    log(`${colors.blue}Check the output above for any warnings or errors.${colors.reset}`)
    
  } catch (error) {
    logError(`Test execution failed: ${error.message}`)
    await cleanup() // Try to cleanup even if tests failed
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  runTests()
}

module.exports = { runTests }