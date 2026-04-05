const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false
  },
  
  // Subscription Information
  subscription: {
    type: String,
    enum: ['free', 'normal', 'premium'],
    default: 'free'
  },
  
  subscriptionExpires: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
  },
  
  // Payment Information
  stripeCustomerId: String,
  stripeSubscriptionId: String,
  paymentMethod: String,
  
  // Trading Preferences
  tradingPreferences: {
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    preferredAssets: [{
      type: String,
      enum: ['BTC', 'ETH', 'SOL', 'ADA', 'DOGE', 'XRP', 'DOT', 'AVAX']
    }],
    notificationChannels: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: true }
    },
    alertThresholds: {
      priceChange: { type: Number, default: 5 }, // percentage
      volumeSpike: { type: Number, default: 20 } // percentage
    }
  },
  
  // Account Settings
  settings: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'auto'
    },
    language: {
      type: String,
      default: 'en'
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },
    emailVerified: {
      type: Boolean,
      default: false
    }
  },
  
  // Statistics
  stats: {
    totalAlerts: { type: Number, default: 0 },
    successfulAlerts: { type: Number, default: 0 },
    totalTrades: { type: Number, default: 0 },
    profitLoss: { type: Number, default: 0 },
    lastLogin: Date,
    loginCount: { type: Number, default: 0 }
  },
  
  // Security
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  loginAttempts: { type: Number, default: 0 },
  lockUntil: Date,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for subscription status
userSchema.virtual('subscriptionStatus').get(function() {
  if (this.subscription === 'free') return 'active';
  if (this.subscriptionExpires > new Date()) return 'active';
  return 'expired';
});

// Virtual for isPremium
userSchema.virtual('isPremium').get(function() {
  return this.subscription === 'premium' && this.subscriptionStatus === 'active';
});

// Virtual for isNormal
userSchema.virtual('isNormal').get(function() {
  return this.subscription === 'normal' && this.subscriptionStatus === 'active';
});

// Virtual for isFree
userSchema.virtual('isFree').get(function() {
  return this.subscription === 'free' || this.subscriptionStatus === 'expired';
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Update timestamp on save
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to check if account is locked
userSchema.methods.isLocked = function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
};

// Method to increment login attempts
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 }
    });
  }
  
  // Otherwise increment
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Lock the account if we've reached max attempts
  if (this.loginAttempts + 1 >= 5 && !this.isLocked()) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 }; // 2 hours
  }
  
  return this.updateOne(updates);
};

// Method to reset login attempts
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 }
  });
};

// Method to generate JWT token
userSchema.methods.generateAuthToken = function() {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { 
      userId: this._id,
      email: this.email,
      subscription: this.subscription,
      isPremium: this.isPremium
    },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '7d' }
  );
};

// Method to get user profile (without sensitive data)
userSchema.methods.getProfile = function() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    subscription: this.subscription,
    subscriptionStatus: this.subscriptionStatus,
    subscriptionExpires: this.subscriptionExpires,
    isPremium: this.isPremium,
    isNormal: this.isNormal,
    isFree: this.isFree,
    tradingPreferences: this.tradingPreferences,
    settings: this.settings,
    stats: this.stats,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// Static method to find active premium users
userSchema.statics.findActivePremiumUsers = function() {
  return this.find({
    subscription: 'premium',
    subscriptionExpires: { $gt: new Date() }
  });
};

// Indexes for better performance
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ subscription: 1, subscriptionExpires: 1 });
userSchema.index({ 'stats.lastLogin': -1 });
userSchema.index({ createdAt: -1 });

const User = mongoose.model('User', userSchema);

module.exports = User;