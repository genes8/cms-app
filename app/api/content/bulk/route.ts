import { type NextRequest, NextResponse } from "next/server"
import { DatabaseContentService } from "@/lib/database"
import { validateBulkOperation, validateBulkStatusUpdate, formatValidationErrors } from "@/lib/validation"

// POST /api/content/bulk - Bulk operations on content items
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    const validationResult = validateBulkOperation(body)
    
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid bulk operation data",
          validation: formatValidationErrors(validationResult.error)
        },
        { status: 400 }
      )
    }
    
    const { action, ids, updates } = validationResult.data

    let result: {
      deleted?: number;
      published?: number;
      archived?: number;
      updated?: number;
      failed: string[];
    }

    switch (action) {
      case 'delete':
        result = DatabaseContentService.bulkDeleteContent(ids)
        break
        
      case 'publish':
        result = DatabaseContentService.bulkPublishContent(ids)
        break
        
      case 'archive':
        result = DatabaseContentService.bulkArchiveContent(ids)
        break
        
      case 'update':
        result = DatabaseContentService.bulkUpdateContent(ids, updates!)
        break
        
      default:
        return NextResponse.json(
          {
            success: false,
            error: "Invalid action. Supported actions: delete, publish, archive, update",
          },
          { status: 400 },
        )
    }

    // Determine success status
    const totalRequested = ids.length
    const totalFailed = result.failed.length
    const isPartialSuccess = totalFailed > 0 && totalFailed < totalRequested
    const isCompleteFailure = totalFailed === totalRequested

    const responseStatus = isCompleteFailure ? 500 : 200

    return NextResponse.json(
      {
        success: !isCompleteFailure,
        action,
        result,
        summary: {
          requested: totalRequested,
          succeeded: totalRequested - totalFailed,
          failed: totalFailed,
          partialSuccess: isPartialSuccess
        }
      },
      { status: responseStatus }
    )
  } catch (error) {
    console.error('Bulk operation error:', error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to perform bulk operation",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}

// PATCH /api/content/bulk - Bulk status updates (alternative endpoint for simple status changes)
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    const validationResult = validateBulkStatusUpdate(body)
    
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid bulk status update data",
          validation: formatValidationErrors(validationResult.error)
        },
        { status: 400 }
      )
    }
    
    const { ids, status } = validationResult.data

    const updates: any = { status }
    
    // Set published_at when publishing
    if (status === 'published') {
      updates.published_at = new Date().toISOString()
    }

    const result = DatabaseContentService.bulkUpdateContent(ids, updates)

    const totalRequested = ids.length
    const totalFailed = result.failed.length
    const isCompleteFailure = totalFailed === totalRequested

    return NextResponse.json(
      {
        success: !isCompleteFailure,
        result: {
          updated: result.updated,
          failed: result.failed
        },
        summary: {
          requested: totalRequested,
          succeeded: totalRequested - totalFailed,
          failed: totalFailed
        }
      },
      { status: isCompleteFailure ? 500 : 200 }
    )
  } catch (error) {
    console.error('Bulk status update error:', error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update content status",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}