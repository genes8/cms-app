interface AIUsageRecord {
  id: string
  userId: string
  operation: 'generate' | 'improve' | 'seo' | 'template'
  tokens: number
  cost: number
  timestamp: Date
  contentType: string
  success: boolean
  errorMessage?: string
}

interface UsageStats {
  today: {
    requests: number
    tokens: number
    cost: number
  }
  thisMonth: {
    requests: number
    tokens: number
    cost: number
  }
  total: {
    requests: number
    tokens: number
    cost: number
  }
}

class AIUsageTracker {
  private static instance: AIUsageTracker
  private usage: Map<string, AIUsageRecord[]> = new Map()

  static getInstance(): AIUsageTracker {
    if (!AIUsageTracker.instance) {
      AIUsageTracker.instance = new AIUsageTracker()
    }
    return AIUsageTracker.instance
  }

  async trackUsage(record: Omit<AIUsageRecord, 'id' | 'timestamp'>): Promise<void> {
    const usageRecord: AIUsageRecord = {
      ...record,
      id: this.generateId(),
      timestamp: new Date()
    }

    const userUsage = this.usage.get(record.userId) || []
    userUsage.push(usageRecord)
    this.usage.set(record.userId, userUsage)

    // In production, persist to database
    console.log('AI Usage Tracked:', usageRecord)
  }

  async getUserStats(userId: string): Promise<UsageStats> {
    const userUsage = this.usage.get(userId) || []
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const todayUsage = userUsage.filter(u => u.timestamp >= today && u.success)
    const monthUsage = userUsage.filter(u => u.timestamp >= thisMonth && u.success)
    const totalUsage = userUsage.filter(u => u.success)

    return {
      today: {
        requests: todayUsage.length,
        tokens: todayUsage.reduce((sum, u) => sum + u.tokens, 0),
        cost: todayUsage.reduce((sum, u) => sum + u.cost, 0)
      },
      thisMonth: {
        requests: monthUsage.length,
        tokens: monthUsage.reduce((sum, u) => sum + u.tokens, 0),
        cost: monthUsage.reduce((sum, u) => sum + u.cost, 0)
      },
      total: {
        requests: totalUsage.length,
        tokens: totalUsage.reduce((sum, u) => sum + u.tokens, 0),
        cost: totalUsage.reduce((sum, u) => sum + u.cost, 0)
      }
    }
  }

  async checkDailyLimit(userId: string): Promise<{ exceeded: boolean; usage: number; limit: number }> {
    const stats = await this.getUserStats(userId)
    const dailyLimit = parseInt(process.env.AI_TOKENS_PER_DAY || "10000")
    
    return {
      exceeded: stats.today.tokens >= dailyLimit,
      usage: stats.today.tokens,
      limit: dailyLimit
    }
  }

  async checkMonthlyCostLimit(userId: string): Promise<{ exceeded: boolean; cost: number; limit: number }> {
    const stats = await this.getUserStats(userId)
    const monthlyLimit = parseFloat(process.env.AI_MONTHLY_COST_LIMIT || "100.00")
    
    return {
      exceeded: stats.thisMonth.cost >= monthlyLimit,
      cost: stats.thisMonth.cost,
      limit: monthlyLimit
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9)
  }
}

export const aiUsageTracker = AIUsageTracker.getInstance()
export type { AIUsageRecord, UsageStats }