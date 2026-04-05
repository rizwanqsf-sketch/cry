const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  // User reference
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  
  // Alert Configuration
  name: {
    type: String,
    required: [true, 'Alert name is required'],
    trim: true,
    minlength: [2, 'Alert name must be at least 2 characters'],
    maxlength: [100, 'Alert name cannot exceed 100 characters']
  },
  
  asset: {
    type: String,
    required: [true, 'Asset symbol is required'],
    uppercase: true,
    enum: ['BTC', 'ETH', 'SOL', 'ADA', 'DOGE', 'XRP', 'DOT', 'AVAX', 'BNB', 'MATIC', 'LTC', 'UNI', 'LINK', 'ATOM'],
    index: true
  },
  
  alertType: {
    type: String,
    required: [true, 'Alert type is required'],
    enum: ['price_above', 'price_below', 'price_change', 'volume_spike', 'technical_indicator', 'ai_signal'],
    default: 'price_above'
  },
  
  // Price-based alerts
  targetPrice: {
    type: Number,
    required: function() {
      return ['price_above', 'price_below'].includes(this.alertType);
    }
  },
  
  // Percentage-based alerts
  targetPercentage: {
    type: Number,
    required: function() {
      return this.alertType === 'price_change';
    },
    min: 0.1,
    max: 100
  },
  
  // Volume alerts
  volumeThreshold: {
    type: Number,
    required: function() {
      return this.alertType === 'volume_spike';
    }
  },
  
  // Technical indicators
  indicatorType: {
    type: String,
    enum: ['rsi', 'macd', 'bollinger', 'moving_average', 'support', 'resistance'],
    required: function() {
      return this.alertType === 'technical_indicator';
    }
  },
  
  indicatorValue: {
    type: Number,
    required: function() {
      return this.alertType === 'technical_indicator';
    }
  },
  
  // AI Signal alerts
  aiModel: {
    type: String,
    enum: ['pattern_recognition', 'sentiment_analysis', 'predictive_model', 'anomaly_detection'],
    required: function() {
      return this.alertType === 'ai_signal';
    }
  },
  
  aiConfidence: {
    type: Number,
    min: 0,
    max: 100,
    required: function() {
      return this.alertType === 'ai_signal';
    }
  },
  
  // Alert Settings
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  
  notificationChannels: [{
    type: String,
    enum: ['email', 'sms', 'push', 'telegram', 'discord'],
    default: ['email']
  }],
  
  active: {
    type: Boolean,
    default: true,
    index: true
  },
  
  recurring: {
    type: Boolean,
    default: false
  },
  
  recurrenceInterval: {
    type: String,
    enum: ['once', 'daily', 'weekly', 'monthly'],
    default: 'once'
  },
  
  // Alert Execution
  lastTriggered: Date,
  
  triggerCount: {
    type: Number,
    default: 0
  },
  
  triggerHistory: [{
    timestamp: Date,
    price: Number,
    value: mongoose.Schema.Types.Mixed,
    notificationSent: Boolean,
    notificationChannels: [String]
  }],
  
  nextCheck: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  // Metadata
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  
  // AI Agent Integration
  aiAgentId: String,
  aiAnalysis: {
    confidenceScore: Number,
    patternDetected: String,
    marketCondition: String,
    recommendation: String,
    lastAnalysis: Date
  },
  
  // Performance Metrics
  performance: {
    accuracy: Number,
    falsePositives: { type: Number, default: 0 },
    truePositives: { type: Number, default: 0 },
    responseTime: Number, // in milliseconds
    successRate: Number
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  expiresAt: {
    type: Date,
    default: function() {
      // Default expiration: 30 days from creation
      return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    },
    index: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for alert status
alertSchema.virtual('status').get(function() {
  if (!this.active) return 'disabled';
  if (this.expiresAt && this.expiresAt < new Date()) return 'expired';
  if (this.triggerCount > 0) return 'triggered';
  return 'active';
});

// Virtual for isExpired
alertSchema.virtual('isExpired').get(function() {
  return this.expiresAt && this.expiresAt < new Date();
});

// Virtual for daysUntilExpiry
alertSchema.virtual('daysUntilExpiry').get(function() {
  if (!this.expiresAt) return null;
  const diff = this.expiresAt - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Method to check if alert should trigger
alertSchema.methods.shouldTrigger = function(currentPrice, marketData) {
  if (!this.active || this.isExpired) return false;
  
  const now = new Date();
  
  switch (this.alertType) {
    case 'price_above':
      return currentPrice >= this.targetPrice;
      
    case 'price_below':
      return currentPrice <= this.targetPrice;
      
    case 'price_change':
      // This would compare with previous price
      // For now, return false as we need price history
      return false;
      
    case 'volume_spike':
      return marketData?.volume >= this.volumeThreshold;
      
    case 'technical_indicator':
      // This would check technical indicators
      return false;
      
    case 'ai_signal':
      return this.aiConfidence >= 80; // Trigger if AI confidence is high
      
    default:
      return false;
  }
};

// Method to trigger alert
alertSchema.methods.trigger = async function(triggerData) {
  this.lastTriggered = new Date();
  this.triggerCount += 1;
  
  this.triggerHistory.push({
    timestamp: new Date(),
    price: triggerData.price,
    value: triggerData.value,
    notificationSent: false,
    notificationChannels: this.notificationChannels
  });
  
  // Limit history to last 50 triggers
  if (this.triggerHistory.length > 50) {
    this.triggerHistory = this.triggerHistory.slice(-50);
  }
  
  // Update next check time for recurring alerts
  if (this.recurring) {
    const intervalMap = {
      'daily': 24 * 60 * 60 * 1000,
      'weekly': 7 * 24 * 60 * 60 * 1000,
      'monthly': 30 * 24 * 60 * 60 * 1000
    };
    
    if (intervalMap[this.recurrenceInterval]) {
      this.nextCheck = new Date(Date.now() + intervalMap[this.recurrenceInterval]);
    }
  }
  
  await this.save();
  
  return {
    alertId: this._id,
    name: this.name,
    asset: this.asset,
    alertType: this.alertType,
    triggeredAt: this.lastTriggered,
    triggerData: triggerData,
    notificationChannels: this.notificationChannels
  };
};

// Method to get alert summary
alertSchema.methods.getSummary = function() {
  return {
    id: this._id,
    name: this.name,
    asset: this.asset,
    alertType: this.alertType,
    status: this.status,
    priority: this.priority,
    active: this.active,
    triggerCount: this.triggerCount,
    lastTriggered: this.lastTriggered,
    createdAt: this.createdAt,
    expiresAt: this.expiresAt,
    daysUntilExpiry: this.daysUntilExpiry,
    description: this.description,
    tags: this.tags
  };
};

// Method to get alert details
alertSchema.methods.getDetails = function() {
  const summary = this.getSummary();
  
  return {
    ...summary,
    targetPrice: this.targetPrice,
    targetPercentage: this.targetPercentage,
    volumeThreshold: this.volumeThreshold,
    indicatorType: this.indicatorType,
    indicatorValue: this.indicatorValue,
    aiModel: this.aiModel,
    aiConfidence: this.aiConfidence,
    notificationChannels: this.notificationChannels,
    recurring: this.recurring,
    recurrenceInterval: this.recurrenceInterval,
    nextCheck: this.nextCheck,
    aiAnalysis: this.aiAnalysis,
    performance: this.performance,
    triggerHistory: this.triggerHistory.slice(-10) // Last 10 triggers
  };
};

// Static method to find active alerts for a user
alertSchema.statics.findActiveByUser = function(userId) {
  return this.find({
    userId,
    active: true,
    expiresAt: { $gt: new Date() }
  }).sort({ priority: -1, createdAt: -1 });
};

// Static method to find alerts due for checking
alertSchema.statics.findDueForCheck = function() {
  return this.find({
    active: true,
    expiresAt: { $gt: new Date() },
    nextCheck: { $lte: new Date() }
  }).limit(100); // Limit to 100 at a time
};

// Static method to find alerts by asset
alertSchema.statics.findByAsset = function(asset, activeOnly = true) {
  const query = { asset: asset.toUpperCase() };
  if (activeOnly) {
    query.active = true;
    query.expiresAt = { $gt: new Date() };
  }
  return this.find(query);
};

// Static method to get alert statistics
alertSchema.statics.getStatistics = async function(userId = null) {
  const matchStage = userId ? { userId } : {};
  
  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalAlerts: { $sum: 1 },
        activeAlerts: { 
          $sum: { 
            $cond: [
              { $and: [
                { $eq: ['$active', true] },
                { $gt: ['$expiresAt', new Date()] }
              ]},
              1, 0
            ]
          }
        },
        triggeredAlerts: { $sum: '$triggerCount' },
        averageTriggers: { $avg: '$triggerCount' },
        highPriorityAlerts: {
          $sum: {
            $cond: [{ $eq: ['$priority', 'high'] }, 1, 0]
          }
        },
        criticalPriorityAlerts: {
          $sum: {
            $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0]
          }
        }
      }
    }
  ]);
  
  return stats[0] || {
    totalAlerts: 0,
    activeAlerts: 0,
    triggeredAlerts: 0,
    averageTriggers: 0,
    highPriorityAlerts: 0,
    criticalPriorityAlerts: 0
  };
};

// Indexes for better performance
alertSchema.index({ userId: 1, active: 1, expiresAt: 1 });
alertSchema.index({ asset: 1, active: 1 });
alertSchema.index({ nextCheck: 1 });
alertSchema.index({ priority: 1 });
alertSchema.index({ 'aiAnalysis.lastAnalysis': -1 });
alertSchema.index({ createdAt: -1 });

const Alert = mongoose.model('Alert', alertSchema);

module.exports = Alert;