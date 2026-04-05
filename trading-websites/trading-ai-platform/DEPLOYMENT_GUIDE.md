# Deployment Guide - Trading AI Platform

This guide provides step-by-step instructions for deploying the Trading AI Platform to your Hostinger VPS (Stinger).

## 🎯 Prerequisites

### 1. Hostinger VPS Access
- SSH access to your VPS
- Root or sudo privileges
- Domain name pointed to your VPS (optional but recommended)

### 2. Required Software on VPS
- Node.js 18+ and npm 9+
- MongoDB 6+
- Git
- Nginx
- PM2 (for process management)

### 3. Domain Configuration (Optional)
- Domain registered and pointing to your VPS IP
- SSL certificate (Let's Encrypt recommended)

## 🚀 Quick Deployment Script

Run this script on your VPS for automated deployment:

```bash
#!/bin/bash

# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y nodejs npm git nginx mongodb

# Install PM2 globally
sudo npm install -g pm2

# Clone repository
git clone https://github.com/yourusername/trading-ai-platform.git
cd trading-ai-platform

# Install backend dependencies
cd backend
npm install --production

# Install frontend dependencies and build
cd ../frontend
npm install --production
npm run build

# Configure environment
cd ../backend
cp .env.example .env
# Edit .env with your values
nano .env

# Start backend with PM2
pm2 start app.js --name trading-ai-backend
pm2 save
pm2 startup

# Configure Nginx
sudo cp ../nginx.conf /etc/nginx/sites-available/trading-ai
sudo ln -s /etc/nginx/sites-available/trading-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

echo "✅ Deployment complete! Visit http://your-vps-ip"
```

## 📋 Manual Deployment Steps

### Step 1: SSH into Your VPS

```bash
ssh user@your-hostinger-vps
# Replace with your actual VPS IP and username
```

### Step 2: Update System Packages

```bash
sudo apt update
sudo apt upgrade -y
```

### Step 3: Install Required Software

#### Install Node.js 18+
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node --version  # Should show v18.x or higher
```

#### Install MongoDB
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file for MongoDB
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update packages and install MongoDB
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
sudo systemctl status mongod
```

#### Install Nginx
```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

#### Install PM2
```bash
sudo npm install -g pm2
```

### Step 4: Clone Repository

```bash
cd /var/www
sudo git clone https://github.com/yourusername/trading-ai-platform.git
sudo chown -R $USER:$USER trading-ai-platform/
cd trading-ai-platform
```

### Step 5: Configure Backend

```bash
cd backend

# Install dependencies
npm install --production

# Configure environment
cp .env.example .env
nano .env  # Edit with your values
```

**Required .env values:**
```env
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb://localhost:27017/trading-ai
JWT_SECRET=your-very-secure-jwt-secret-key-here
FRONTEND_URL=https://yourdomain.com
# Add other API keys as needed
```

### Step 6: Configure Frontend

```bash
cd ../frontend

# Install dependencies
npm install --production

# Build for production
npm run build

# Configure environment (if needed)
cp .env.example .env.production
nano .env.production
```

### Step 7: Start Backend with PM2

```bash
cd ../backend

# Start the application
pm2 start app.js --name trading-ai-backend

# Save PM2 process list
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Follow the instructions shown
```

### Step 8: Configure Nginx

Create Nginx configuration:

```bash
sudo nano /etc/nginx/sites-available/trading-ai
```

Paste this configuration (adjust domain name):

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect HTTP to HTTPS (if using SSL)
    # return 301 https://$server_name$request_uri;
    
    location / {
        root /var/www/trading-ai-platform/frontend/build;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /socket.io {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private auth;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    gzip_disable "MSIE [1-6]\.";
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/trading-ai /etc/nginx/sites-enabled/
sudo nginx -t  # Test configuration
sudo systemctl restart nginx
```

### Step 9: Configure Firewall (Optional but Recommended)

```bash
# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
sudo ufw status
```

### Step 10: Setup SSL with Let's Encrypt (Recommended)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal setup
sudo certbot renew --dry-run
```

## 🔧 Post-Deployment Configuration

### 1. Database Initialization

```bash
# Connect to MongoDB
mongo

# Create database and user
use trading-ai
db.createUser({
  user: "tradingai",
  pwd: "secure-password-here",
  roles: [{ role: "readWrite", db: "trading-ai" }]
})
```

### 2. Configure Backend .env

Update your backend `.env` file with MongoDB credentials:

```env
MONGODB_URI=mongodb://tradingai:secure-password-here@localhost:27017/trading-ai?authSource=admin
```

### 3. Restart Services

```bash
# Restart backend
pm2 restart trading-ai-backend

# Restart Nginx
sudo systemctl restart nginx
```

## 📊 Monitoring and Maintenance

### 1. Check Application Status

```bash
# Check PM2 status
pm2 status
pm2 logs trading-ai-backend

# Check Nginx status
sudo systemctl status nginx

# Check MongoDB status
sudo systemctl status mongod
```

### 2. View Logs

```bash
# Application logs
pm2 logs trading-ai-backend --lines 100

# Nginx access logs
sudo tail -f /var/log/nginx/access.log

# Nginx error logs
sudo tail -f /var/log/nginx/error.log

# MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log
```

### 3. Backup Database

```bash
# Create backup directory
mkdir -p ~/backups/mongodb

# Backup database
mongodump --uri="mongodb://localhost:27017/trading-ai" --out=~/backups/mongodb/$(date +%Y%m%d_%H%M%S)

# Restore from backup
mongorestore --uri="mongodb://localhost:27017/trading-ai" ~/backups/mongodb/backup-folder/
```

### 4. Update Application

```bash
cd /var/www/trading-ai-platform

# Pull latest changes
git pull origin main

# Update backend
cd backend
npm install --production
pm2 restart trading-ai-backend

# Update frontend
cd ../frontend
npm install --production
npm run build
```

## 🚨 Troubleshooting

### 1. Application Not Starting

```bash
# Check PM2 logs
pm2 logs trading-ai-backend

# Check if port is in use
sudo netstat -tulpn | grep :3001

# Check Node.js version
node --version
```

### 2. Nginx 502 Bad Gateway

```bash
# Check if backend is running
pm2 status

# Check backend logs
pm2 logs trading-ai-backend

# Test backend directly
curl http://localhost:3001/api/health
```

### 3. MongoDB Connection Issues

```bash
# Check MongoDB status
sudo systemctl status mongod

# Check MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log

# Test MongoDB connection
mongo --eval "db.adminCommand('ping')"
```

### 4. SSL Certificate Issues

```bash
# Check certificate status
sudo certbot certificates

# Renew certificate
sudo certbot renew

# Check Nginx SSL configuration
sudo nginx -t
```

## 🔒 Security Hardening

### 1. Secure SSH

```bash
# Change SSH port
sudo nano /etc/ssh/sshd_config
# Change Port 22 to a different number

# Disable root login
# PermitRootLogin no

# Restart SSH
sudo systemctl restart sshd
```

### 2. Configure Firewall Rules

```bash
# Allow only necessary ports
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### 3. Regular Updates

```bash
# Update system weekly
sudo apt update
sudo apt upgrade -y
sudo apt autoremove -y

# Update Node.js packages
cd /var/www/trading-ai-platform/backend
npm audit fix

cd ../frontend
npm audit fix
```

## 📈 Performance Optimization

### 1. Nginx Optimization

```bash
sudo nano /etc/nginx/nginx.conf
```

Add these optimizations:

```nginx
# Worker processes
worker_processes auto;

# Connection handling
events {
    worker_connections 1024;
    multi_accept on;
}

# Keepalive timeout
keepalive_timeout 65;
keepalive_requests 100;

# Buffer sizes
client_body_buffer_size 10K;
client_header_buffer_size 1k;
client_max_body_size 8m;
large_client_header_buffers 2 1k;
```

### 2. MongoDB Optimization

```bash
sudo nano /etc/mongod.conf
```

```yaml
storage:
  dbPath: /var/lib/mongodb
  journal:
    enabled: true
  wiredTiger:
    engineConfig:
      cacheSizeGB: 1  # Adjust based on available RAM

systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod.log

net:
  port: 27017
  bindIp: 127.0.0.1  # Only local connections
```

### 3. PM2 Cluster Mode

```bash
# Start with multiple instances
pm2 delete trading-ai-backend
pm2 start app.js -i max --name trading-ai-backend
```

## 🎯 Deployment Verification Checklist

- [ ] Application accessible via domain/IP
- [ ] HTTPS working (if configured)
- [ ] API endpoints responding
- [ ] WebSocket connections working
- [ ] Database connected and responsive
- [ ] User registration/login working
- [ ] Alerts creation working
- [ ] Real-time updates working
- [ ] Privacy policy page accessible
- [ ] All subscription plans visible
- [ ] Email notifications working (if configured)
- [ ] Error pages working (404, 500)
- [ ] Mobile responsive design
- [ ] Performance acceptable (<3s load time)
- [ ] Security headers present
- [ ] SSL certificate valid
- [ ] Backups configured
- [ ] Monitoring set up
- [ ] Logs being captured

## 📞 Support

If you encounter issues:

1. **Check logs**: `pm2 logs trading-ai-backend`
2. **Verify configuration**: Check all .env files
3. **Test connectivity**: Use curl to test endpoints
4. **Check services**: Verify all services are running
5. **Review this guide**: Ensure all steps were followed

For additional help:
- **Email**: support@tradingaipro.com
- **Documentation**: [docs.tradingaipro.com](https://docs.tradingaipro.com)
- **GitHub Issues**: [Report bugs](https://github.com/yourusername/trading-ai-platform/issues)

---

**Happy Trading! 🚀**