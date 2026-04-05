# GitHub Repository Setup Guide

Follow these steps to push your Trading AI Platform to GitHub and deploy to Hostinger VPS.

## Step 1: Create GitHub Repository

1. **Go to GitHub**: https://github.com
2. **Click "+" icon** → **New repository**
3. **Repository name**: `trading-ai-platform`
4. **Description**: "Professional Trading AI Platform with AI agent integration"
5. **Visibility**: Public (or Private if preferred)
6. **Initialize with README**: ✅ Check
7. **Add .gitignore**: Select Node
8. **License**: MIT License
9. **Click "Create repository"**

## Step 2: Push to GitHub

Run these commands in your terminal:

```bash
# Navigate to project
cd /root/.openclaw/workspace/trading-ai-platform

# Add GitHub remote (replace with your actual GitHub URL)
git remote add origin https://github.com/YOUR_USERNAME/trading-ai-platform.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Hostinger VPS

### Option A: Manual Deployment (Recommended for first time)

1. **SSH into your Hostinger VPS**:
```bash
ssh user@your-hostinger-vps-ip
```

2. **Clone the repository**:
```bash
cd /var/www
git clone https://github.com/YOUR_USERNAME/trading-ai-platform.git
cd trading-ai-platform
```

3. **Follow the deployment guide**:
```bash
# Read the deployment guide
cat DEPLOYMENT_GUIDE.md

# Or follow quick deployment script
bash <(curl -s https://raw.githubusercontent.com/YOUR_USERNAME/trading-ai-platform/main/deploy.sh)
```

### Option B: Automated Deployment with Webhooks

1. **Create deploy.sh script on VPS**:
```bash
#!/bin/bash
cd /var/www/trading-ai-platform
git pull origin main
cd backend
npm install --production
pm2 restart trading-ai-backend
cd ../frontend
npm install --production
npm run build
```

2. **Set up GitHub Webhook**:
   - Go to repository Settings → Webhooks → Add webhook
   - Payload URL: `http://your-vps-ip:3000/deploy` (or your webhook endpoint)
   - Content type: `application/json`
   - Events: `Push events`
   - Add secret for security

## Step 4: Configure Environment Variables

On your VPS, create `.env` files:

### Backend (.env)
```bash
cd /var/www/trading-ai-platform/backend
nano .env
```

Paste:
```env
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb://localhost:27017/trading-ai
JWT_SECRET=generate-a-secure-random-string-here
FRONTEND_URL=https://yourdomain.com
# Add other API keys as needed
```

### Frontend (.env.production)
```bash
cd ../frontend
nano .env.production
```

Paste:
```env
REACT_APP_API_URL=https://yourdomain.com/api
REACT_APP_WS_URL=wss://yourdomain.com
REACT_APP_STRIPE_PUBLIC_KEY=your-stripe-public-key
```

## Step 5: Start Services

```bash
# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Start backend with PM2
cd backend
npm install --production
pm2 start app.js --name trading-ai-backend
pm2 save
pm2 startup

# Build frontend
cd ../frontend
npm install --production
npm run build

# Configure Nginx
sudo cp nginx.conf /etc/nginx/sites-available/trading-ai
sudo ln -s /etc/nginx/sites-available/trading-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Step 6: Verify Deployment

1. **Check if website is accessible**: `https://yourdomain.com`
2. **Test API endpoints**: `https://yourdomain.com/api/health`
3. **Check WebSocket connection**: Open browser console, should see WebSocket connected
4. **Test user registration**: Create a new account
5. **Verify privacy policy page**: `https://yourdomain.com/privacy-policy`

## Step 7: Setup SSL (Highly Recommended)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

## Troubleshooting

### If git push fails:
```bash
# Force push (if needed)
git push -f origin main

# Or reset and push
git reset --hard origin/main
git pull origin main
git push origin main
```

### If deployment fails:
1. Check logs: `pm2 logs trading-ai-backend`
2. Check Nginx: `sudo nginx -t`
3. Check MongoDB: `sudo systemctl status mongod`
4. Check ports: `sudo netstat -tulpn`

## Maintenance Commands

```bash
# Update application
cd /var/www/trading-ai-platform
git pull origin main
cd backend && npm install --production
cd ../frontend && npm install --production && npm run build
pm2 restart trading-ai-backend

# View logs
pm2 logs trading-ai-backend
sudo tail -f /var/log/nginx/error.log

# Backup database
mongodump --db trading-ai --out ~/backups/$(date +%Y%m%d)
```

## GitHub Repository Structure

Your repository now contains:
- Complete backend (Node.js + Express + MongoDB)
- Complete frontend (React + Tailwind CSS)
- AI agent integration
- Privacy policy page
- Professional UI/UX design
- Deployment guides
- Security configurations
- Database models and APIs

## Next Steps

1. **Set up monitoring** (UptimeRobot, Sentry)
2. **Configure backups** (automated database backups)
3. **Set up analytics** (Google Analytics, Mixpanel)
4. **Configure email service** (SendGrid, Mailgun)
5. **Set up payment gateway** (Stripe, PayPal)
6. **Add more AI features** (advanced pattern recognition)

## Support

If you encounter issues:
1. Check the deployment guide: `DEPLOYMENT_GUIDE.md`
2. Check GitHub Issues for similar problems
3. Contact support: support@tradingaipro.com

---

**Your Trading AI Platform is now ready for deployment!** 🚀

Push to GitHub, deploy to Hostinger, and start your trading alerts business!