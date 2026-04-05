# Trading AI Platform

A professional trading alerts platform with AI agent integration, real-time market monitoring, and advanced subscription management.

## 🚀 Features

### Core Features
- **AI-Powered Trading Alerts**: Real-time market monitoring with AI pattern recognition
- **Three Subscription Tiers**: Free, Normal ($29/month), Premium ($99/month)
- **Live Price Graphs**: Interactive charts with multiple timeframes
- **User Authentication**: Secure login with JWT tokens and password encryption
- **Real-time Updates**: WebSocket connections for instant price updates
- **Privacy Policy**: Comprehensive privacy protection with GDPR/CCPA compliance

### Advanced Features
- **Custom Alert Creation**: Price-based, volume-based, and technical indicator alerts
- **Multi-channel Notifications**: Email, SMS, push notifications, Telegram, Discord
- **Portfolio Tracking**: Real-time portfolio value and performance analytics
- **AI Agent Dashboard**: Monitor AI agent status and performance metrics
- **Advanced Security**: Rate limiting, CORS, helmet security headers, data encryption
- **Responsive Design**: Mobile-first approach with dark/light mode support

## 🏗️ Tech Stack

### Backend
- **Node.js** with **Express.js** - Server framework
- **MongoDB** with **Mongoose** - Database and ODM
- **Socket.io** - Real-time WebSocket communication
- **JWT** - Authentication and authorization
- **Bcrypt** - Password hashing
- **Nodemailer** - Email notifications
- **Express Validator** - Input validation

### Frontend
- **React.js** - UI library
- **Tailwind CSS** - Styling framework
- **Chart.js** with **React Chart.js 2** - Data visualization
- **React Router** - Navigation
- **React Query** - Data fetching and caching
- **Socket.io Client** - Real-time updates
- **Framer Motion** - Animations
- **React Hook Form** - Form handling

### DevOps
- **Docker** - Containerization
- **PM2** - Process management
- **Nginx** - Reverse proxy
- **GitHub Actions** - CI/CD (optional)
- **Hostinger VPS** - Deployment target

## 📁 Project Structure

```
trading-ai-platform/
├── backend/
│   ├── app.js                 # Main server file
│   ├── package.json           # Backend dependencies
│   ├── models/                # MongoDB models
│   │   ├── User.js           # User model with subscription
│   │   ├── Alert.js          # Trading alert model
│   │   └── Subscription.js   # Subscription model
│   ├── routes/               # API routes
│   │   ├── auth.js          # Authentication routes
│   │   ├── alerts.js        # Alert management
│   │   ├── subscriptions.js # Subscription handling
│   │   └── market.js        # Market data routes
│   ├── middleware/           # Custom middleware
│   │   └── auth.js          # Authentication middleware
│   └── services/            # Business logic
│       └── ai-agent.js      # AI agent service
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── hooks/          # Custom hooks
│   │   ├── services/       # API services
│   │   └── utils/          # Utility functions
│   ├── public/             # Static files
│   └── package.json        # Frontend dependencies
├── ai-agent/               # Python AI agent (optional)
├── docker-compose.yml      # Docker configuration
├── nginx.conf             # Nginx configuration
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm 9+
- MongoDB 6+
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/trading-ai-platform.git
cd trading-ai-platform
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

4. **Set up environment variables**
```bash
# Backend .env file
cp backend/.env.example backend/.env
# Edit with your values
```

5. **Start development servers**
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm start
```

## 🔧 Configuration

### Backend Environment Variables
```env
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://localhost:27017/trading-ai
JWT_SECRET=your-secret-key-here
FRONTEND_URL=http://localhost:3000
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password
STRIPE_SECRET_KEY=sk_test_...
PAYPAL_CLIENT_ID=your-paypal-client-id
```

### Frontend Environment Variables
```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_WS_URL=ws://localhost:3001
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_...
```

## 🐳 Docker Deployment

1. **Build and run with Docker Compose**
```bash
docker-compose up -d
```

2. **View logs**
```bash
docker-compose logs -f
```

3. **Stop services**
```bash
docker-compose down
```

## 📦 Production Deployment

### Manual Deployment (Hostinger VPS)

1. **SSH into your VPS**
```bash
ssh user@your-hostinger-vps
```

2. **Clone repository**
```bash
git clone https://github.com/yourusername/trading-ai-platform.git
cd trading-ai-platform
```

3. **Install dependencies**
```bash
cd backend && npm install --production
cd ../frontend && npm install --production
```

4. **Build frontend**
```bash
cd frontend
npm run build
```

5. **Configure Nginx**
```bash
sudo cp nginx.conf /etc/nginx/sites-available/trading-ai
sudo ln -s /etc/nginx/sites-available/trading-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

6. **Start backend with PM2**
```bash
cd backend
pm2 start app.js --name trading-ai-backend
pm2 save
pm2 startup
```

### Automated Deployment (GitHub Actions)

1. **Set up GitHub Secrets**
   - `SSH_PRIVATE_KEY`: Your VPS SSH private key
   - `VPS_HOST`: Your VPS IP address
   - `VPS_USER`: SSH username

2. **Push to main branch**
```bash
git add .
git commit -m "Deploy to production"
git push origin main
```

## 🔒 Security Features

### Authentication & Authorization
- JWT tokens with expiration
- Password hashing with bcrypt
- Rate limiting on authentication endpoints
- Account lockout after failed attempts
- Secure password reset flow

### Data Protection
- HTTPS encryption (via Nginx)
- Database encryption at rest
- Input validation and sanitization
- SQL injection prevention
- XSS protection headers

### API Security
- CORS configuration
- Helmet security headers
- Rate limiting on all endpoints
- Request validation
- Error handling without sensitive data leakage

## 📊 Database Schema

### Users Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  subscription: ['free', 'normal', 'premium'],
  subscriptionExpires: Date,
  tradingPreferences: Object,
  settings: Object,
  stats: Object,
  createdAt: Date,
  updatedAt: Date
}
```

### Alerts Collection
```javascript
{
  userId: ObjectId,
  name: String,
  asset: String,
  alertType: String,
  targetPrice: Number,
  priority: String,
  notificationChannels: Array,
  active: Boolean,
  triggerCount: Number,
  lastTriggered: Date,
  createdAt: Date,
  expiresAt: Date
}
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh-token` - Refresh JWT token

### Alerts
- `GET /api/alerts` - Get user alerts
- `POST /api/alerts` - Create new alert
- `PUT /api/alerts/:id` - Update alert
- `DELETE /api/alerts/:id` - Delete alert
- `POST /api/alerts/:id/trigger` - Manually trigger alert

### Subscriptions
- `GET /api/subscriptions/plans` - Get available plans
- `POST /api/subscriptions/subscribe` - Subscribe to plan
- `POST /api/subscriptions/cancel` - Cancel subscription
- `GET /api/subscriptions/invoice` - Get invoice history

### Market Data
- `GET /api/market/prices` - Get current prices
- `GET /api/market/history/:symbol` - Get price history
- `GET /api/market/trends` - Get market trends

### AI Agent
- `GET /api/ai-agent/status` - Get AI agent status
- `POST /api/ai-agent/analyze` - Request AI analysis
- `GET /api/ai-agent/performance` - Get performance metrics

## 🎨 Frontend Features

### Dashboard
- Real-time price tickers
- Portfolio overview
- Recent alerts
- Performance charts
- Quick actions

### Alert Management
- Create custom alerts
- Alert history and statistics
- Notification preferences
- Bulk operations

### Subscription Management
- Plan comparison
- Upgrade/downgrade
- Payment history
- Invoice download

### User Settings
- Profile management
- Security settings
- Notification preferences
- Trading preferences

## 🤖 AI Agent Features

### Market Monitoring
- Real-time price tracking
- Volume analysis
- Pattern recognition
- Sentiment analysis

### Alert Generation
- Automatic alert creation
- Risk assessment
- Confidence scoring
- Performance optimization

### Learning System
- Pattern learning
- User preference adaptation
- Market condition adaptation
- Performance improvement over time

## 📈 Performance Optimization

### Backend
- Database indexing
- Query optimization
- Caching with Redis (optional)
- Connection pooling
- Compression middleware

### Frontend
- Code splitting
- Lazy loading
- Image optimization
- Service workers (PWA)
- Bundle optimization

### Infrastructure
- CDN for static assets
- Load balancing (optional)
- Database replication (optional)
- Monitoring and alerts

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

### E2E Tests
```bash
npm run test:e2e
```

## 📝 Documentation

- [API Documentation](docs/api.md)
- [Database Schema](docs/database.md)
- [Deployment Guide](docs/deployment.md)
- [Security Guidelines](docs/security.md)
- [Contributing Guide](docs/contributing.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [docs.tradingaipro.com](https://docs.tradingaipro.com)
- **Email**: support@tradingaipro.com
- **Discord**: [Join our community](https://discord.gg/trading-ai)
- **GitHub Issues**: [Report bugs](https://github.com/yourusername/trading-ai-platform/issues)

## 🙏 Acknowledgments

- [OpenAI](https://openai.com) for AI inspiration
- [Binance API](https://binance-docs.github.io/) for market data
- [Chart.js](https://www.chartjs.org/) for data visualization
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [React](https://reactjs.org/) for the frontend framework

---

**Built with ❤️ by the Trading AI Pro Team**