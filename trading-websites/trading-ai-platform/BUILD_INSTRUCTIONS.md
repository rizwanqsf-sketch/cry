# Trading AI Platform - Build Instructions

This is a full-stack React application. Follow these steps to build and run it.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm 9+
- MongoDB (for backend)

### 1. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Fix Deprecated Packages (if needed)

If you see deprecated package warnings, run:

```bash
# Update deprecated packages
npm update

# Or install specific versions
npm install supertest@7.1.3
```

### 3. Set Up Environment Variables

Create `.env` file in the root directory:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/trading_ai
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### 4. Run the Application

```bash
# Development mode (both frontend and backend)
npm run dev

# Or run separately:
# Backend only
npm run server

# Frontend only
npm run client
```

### 5. Build for Production

```bash
# Build frontend
npm run build

# Start production server
npm start
```

## ⚠️ Common Issues & Solutions

### 1. "react-scripts: command not found"
```bash
cd frontend
npm install react-scripts --save
```

### 2. Deprecated Package Warnings
These are warnings, not errors. The app will still work. To fix:
- Update to newer package versions
- Or ignore warnings for development

### 3. Security Vulnerabilities
Run audit fix:
```bash
npm audit fix
npm audit fix --force  # For major updates
```

### 4. Memory Leak Warnings
The warnings about `inflight` and `glob` are from dev dependencies. They don't affect production.

## 📁 Project Structure

```
trading-ai-platform/
├── backend/          # Node.js/Express backend
│   ├── app.js       # Main server file
│   ├── routes/      # API routes
│   ├── models/      # MongoDB models
│   └── middleware/  # Auth middleware
├── frontend/        # React frontend
│   ├── src/         # React source code
│   ├── public/      # Static files
│   └── package.json # Frontend dependencies
├── package.json     # Backend dependencies
└── README.md        # Project documentation
```

## 🔧 Alternative: Use Static HTML Version

If you don't need the full React app, use the static HTML versions in the parent directory:
- `complete_trading_website.html`
- `professional_trading_design.html`
- `trading_ai_website.html`

These are ready-to-use HTML files that don't require build steps.

## 📞 Support

For issues, check:
1. Node.js and npm versions
2. MongoDB connection
3. Environment variables
4. Port availability (3000 for frontend, 3001 for backend)