// Trading AI Platform - Backend Server
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const socketIo = require('socket.io');
const http = require('http');
const path = require('path');

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "ws:", "wss:"]
    }
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Middleware
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/trading-ai', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('✅ MongoDB connected successfully');
}).catch(err => {
  console.error('❌ MongoDB connection error:', err);
});

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const alertRoutes = require('./routes/alerts');
const subscriptionRoutes = require('./routes/subscriptions');
const marketRoutes = require('./routes/market');
const aiAgentRoutes = require('./routes/ai-agent');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/ai-agent', aiAgentRoutes);

// Privacy Policy Route
app.get('/privacy-policy', (req, res) => {
  res.json({
    title: 'Privacy Policy - Trading AI Pro',
    lastUpdated: new Date().toISOString().split('T')[0],
    sections: [
      {
        title: 'Information We Collect',
        content: 'We collect information you provide directly to us, such as when you create an account, subscribe to our services, or contact us for support. This may include your name, email address, payment information, and trading preferences.'
      },
      {
        title: 'How We Use Your Information',
        content: 'We use the information we collect to provide, maintain, and improve our services, process your transactions, send you technical notices and support messages, and communicate with you about products, services, and promotions.'
      },
      {
        title: 'Information Sharing',
        content: 'We do not sell, trade, or rent your personal information to third parties. We may share information with trusted service providers who assist us in operating our website and conducting our business, as long as those parties agree to keep this information confidential.'
      },
      {
        title: 'Data Security',
        content: 'We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet or electronic storage is 100% secure.'
      },
      {
        title: 'Your Rights',
        content: 'You have the right to access, correct, or delete your personal information. You can manage your account settings or contact us directly to exercise these rights.'
      },
      {
        title: 'Cookies and Tracking',
        content: 'We use cookies and similar tracking technologies to track activity on our service and hold certain information. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.'
      },
      {
        title: 'Changes to This Policy',
        content: 'We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "last updated" date.'
      },
      {
        title: 'Contact Us',
        content: 'If you have any questions about this Privacy Policy, please contact us at privacy@tradingaipro.com'
      }
    ]
  });
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
  });
}

// WebSocket for real-time updates
io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);
  
  // Join user to their room
  socket.on('join-user', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined room`);
  });
  
  // Price updates
  socket.on('subscribe-prices', (symbols) => {
    symbols.forEach(symbol => {
      socket.join(`price-${symbol}`);
    });
  });
  
  // Alert notifications
  socket.on('subscribe-alerts', (userId) => {
    socket.join(`alerts-${userId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Price update simulation (in production, this would connect to real APIs)
setInterval(() => {
  const prices = {
    'BTC': 63450 + (Math.random() * 1000 - 500),
    'ETH': 3450 + (Math.random() * 100 - 50),
    'SOL': 175 + (Math.random() * 10 - 5)
  };
  
  Object.entries(prices).forEach(([symbol, price]) => {
    io.to(`price-${symbol}`).emit('price-update', {
      symbol,
      price: parseFloat(price.toFixed(2)),
      timestamp: new Date().toISOString(),
      change: (Math.random() * 4 - 2).toFixed(2)
    });
  });
}, 5000); // Update every 5 seconds

// Global error handler
app.use((err, req, res, next) => {
  console.error('🔥 Error:', err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.path,
    method: req.method
  });
});

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready`);
  console.log(`🔒 Security headers enabled`);
  console.log(`📊 Rate limiting active`);
  console.log(`🌐 CORS configured for: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

module.exports = { app, server, io };