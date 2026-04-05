const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication middleware for protecting routes
 * Verifies JWT token and attaches user to request object
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header or cookie
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      // Get token from Authorization header
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      // Get token from cookie
      token = req.cookies.token;
    } else if (req.query.token) {
      // Get token from query parameter (for certain routes)
      token = req.query.token;
    }
    
    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No token provided.'
      });
    }
    
    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          error: 'Token has expired. Please login again.'
        });
      } else if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          error: 'Invalid token. Please login again.'
        });
      } else {
        return res.status(401).json({
          success: false,
          error: 'Token verification failed.'
        });
      }
    }
    
    // Check if user still exists
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User no longer exists.'
      });
    }
    
    // Check if user account is active (you can add more checks here)
    // For example, check if user is banned, suspended, etc.
    
    // Attach user to request object
    req.user = decoded;
    req.user.user = user; // Attach full user object if needed
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during authentication'
    });
  }
};

/**
 * Role-based authorization middleware
 * @param {...String} roles - Allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }
    
    // Check if user has required role
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Required role: ${roles.join(', ')}`
      });
    }
    
    next();
  };
};

/**
 * Subscription level authorization middleware
 * @param {String} requiredLevel - Required subscription level
 */
const requireSubscription = (requiredLevel) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }
      
      // Get fresh user data to ensure subscription status is current
      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }
      
      // Define subscription hierarchy
      const subscriptionHierarchy = {
        'free': 0,
        'normal': 1,
        'premium': 2
      };
      
      const userLevel = subscriptionHierarchy[user.subscription] || 0;
      const requiredLevelValue = subscriptionHierarchy[requiredLevel] || 0;
      
      // Check if subscription is active
      if (user.subscription !== 'free' && user.subscriptionExpires < new Date()) {
        return res.status(403).json({
          success: false,
          error: 'Your subscription has expired. Please renew to access this feature.'
        });
      }
      
      // Check subscription level
      if (userLevel < requiredLevelValue) {
        return res.status(403).json({
          success: false,
          error: `This feature requires ${requiredLevel} subscription. Your current plan: ${user.subscription}`
        });
      }
      
      // Attach subscription info to request
      req.user.subscription = user.subscription;
      req.user.subscriptionStatus = user.subscriptionStatus;
      req.user.isPremium = user.isPremium;
      req.user.isNormal = user.isNormal;
      
      next();
    } catch (error) {
      console.error('Subscription middleware error:', error);
      res.status(500).json({
        success: false,
        error: 'Server error during subscription check'
      });
    }
  };
};

/**
 * Rate limiting middleware for specific routes
 * @param {Object} options - Rate limit options
 */
const rateLimitMiddleware = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // limit each IP to 100 requests per windowMs
    message = 'Too many requests from this IP, please try again later.',
    skipFailedRequests = false,
    keyGenerator = (req) => req.ip,
    handler = (req, res) => {
      res.status(429).json({
        success: false,
        error: message
      });
    }
  } = options;
  
  // Simple in-memory store (in production, use Redis or similar)
  const hits = new Map();
  
  setInterval(() => {
    hits.clear();
  }, windowMs);
  
  return (req, res, next) => {
    const key = keyGenerator(req);
    const currentHits = hits.get(key) || 0;
    
    if (currentHits >= max) {
      return handler(req, res);
    }
    
    hits.set(key, currentHits + 1);
    
    // Add rate limit headers
    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', max - (currentHits + 1));
    res.setHeader('X-RateLimit-Reset', new Date(Date.now() + windowMs).toISOString());
    
    next();
  };
};

/**
 * Validation middleware for request body
 * @param {Object} schema - Joi validation schema
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        errors
      });
    }
    
    // Replace request body with validated data
    req.body = schema.validate(req.body).value;
    next();
  };
};

/**
 * CORS middleware for specific origins
 * @param {Array} allowedOrigins - List of allowed origins
 */
const corsMiddleware = (allowedOrigins = []) => {
  return (req, res, next) => {
    const origin = req.headers.origin;
    
    if (allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    
    next();
  };
};

/**
 * Logging middleware for API requests
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // Log request
  console.log(`📥 ${req.method} ${req.originalUrl} - ${req.ip} - ${new Date().toISOString()}`);
  
  // Log request body (excluding sensitive data)
  if (req.body && Object.keys(req.body).length > 0) {
    const safeBody = { ...req.body };
    
    // Remove sensitive fields from logs
    const sensitiveFields = ['password', 'token', 'secret', 'creditCard', 'cvv'];
    sensitiveFields.forEach(field => {
      if (safeBody[field]) {
        safeBody[field] = '***REDACTED***';
      }
    });
    
    console.log('Request Body:', JSON.stringify(safeBody, null, 2));
  }
  
  // Capture original send function
  const originalSend = res.send;
  
  res.send = function(body) {
    const duration = Date.now() - start;
    
    // Log response
    console.log(`📤 ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
    
    // Log response body (truncated for large responses)
    if (body && typeof body === 'string') {
      try {
        const parsed = JSON.parse(body);
        console.log('Response Body:', JSON.stringify(parsed, null, 2).substring(0, 1000));
      } catch {
        console.log('Response Body:', body.substring(0, 500));
      }
    }
    
    // Call original send
    originalSend.call(this, body);
  };
  
  next();
};

/**
 * Error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('🔥 Error:', err.stack);
  
  // Default error
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors;
  
  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    errors = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  } else if (err.code === 11000) {
    statusCode = 400;
    message = 'Duplicate field value entered';
    errors = Object.keys(err.keyPattern).map(key => ({
      field: key,
      message: `${key} already exists`
    }));
  }
  
  // Send error response
  res.status(statusCode).json({
    success: false,
    error: message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = {
  authMiddleware,
  authorize,
  requireSubscription,
  rateLimitMiddleware,
  validate,
  corsMiddleware,
  requestLogger,
  errorHandler
};