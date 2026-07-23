# 🚀 Kanha Dental Shop — Deployment Guide

Complete guide to deploy Kanha Dental Shop to production.

---

## 📋 Pre-Deployment Checklist

### Backend
- [ ] Set strong `JWT_SECRET` (min 32 characters)
- [ ] Configure production MongoDB URI (Atlas recommended)
- [ ] Update `FRONTEND_URL` to production domain
- [ ] Set `NODE_ENV=production`
- [ ] Review CORS settings
- [ ] Enable rate limiting (optional)
- [ ] Configure error logging (optional: Sentry)
- [ ] Set up database backups
- [ ] Create admin accounts via seed or manually

### Frontend
- [ ] Update `VITE_API_URL` to production backend URL
- [ ] Test all routes and authentication
- [ ] Verify image URLs are accessible
- [ ] Check mobile responsiveness
- [ ] Test all user flows (customer, admin, employee, superadmin)
- [ ] Remove console.logs (optional)
- [ ] Build production bundle

---

## 🌐 Option 1: Deploy to Render + Vercel

### Step 1: Deploy Backend to Render

**1.1 Create MongoDB Atlas Database**
```bash
# Go to https://mongodb.com/atlas
# Create free cluster
# Create database user with strong password
# Whitelist IP: 0.0.0.0/0 (allow from anywhere)
# Get connection string
```

**1.2 Push Code to GitHub**
```bash
cd kanha-dental
git init
git add .
git commit -m "Initial commit - Kanha Dental Shop"
git branch -M main
git remote add origin https://github.com/yourusername/kanha-dental.git
git push -u origin main
```

**1.3 Deploy on Render**
```
1. Go to https://render.com
2. Sign in with GitHub
3. Click "New +" → "Web Service"
4. Connect your GitHub repo: kanha-dental
5. Configure:
   - Name: kanha-dental-backend
   - Root Directory: backend
   - Environment: Node
   - Build Command: npm install
   - Start Command: npm start
   - Instance Type: Free (or paid for better performance)

6. Add Environment Variables:
   PORT=5000
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/kanha_dental
   JWT_SECRET=your_super_strong_secret_key_min_32_chars_random_string
   JWT_EXPIRES_IN=7d
   FRONTEND_URL=https://kanha-dental.vercel.app

7. Click "Create Web Service"
8. Wait for deployment (3-5 minutes)
9. Copy the service URL: https://kanha-dental-backend.onrender.com
```

**1.4 Seed Database** (One-time)
```bash
# Connect to Render shell (from Render dashboard → Shell tab)
npm run seed
```

### Step 2: Deploy Frontend to Vercel

**2.1 Update Frontend .env**
```bash
cd frontend
nano .env  # or edit in your IDE

# Change to:
VITE_API_URL=https://kanha-dental-backend.onrender.com/api
```

**2.2 Deploy on Vercel**
```
1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "New Project"
4. Import your GitHub repo: kanha-dental
5. Configure:
   - Framework Preset: Vite
   - Root Directory: frontend
   - Build Command: npm run build
   - Output Directory: dist
   
6. Add Environment Variable:
   VITE_API_URL = https://kanha-dental-backend.onrender.com/api

7. Click "Deploy"
8. Wait for deployment (1-2 minutes)
9. Your site is live at: https://kanha-dental.vercel.app
```

**2.3 Update Backend CORS**
```bash
# Update FRONTEND_URL in Render environment variables:
FRONTEND_URL=https://kanha-dental.vercel.app

# Redeploy backend (auto-redeploys when you save env vars)
```

---

## 🐳 Option 2: Docker Deployment

### Step 1: Create Dockerfiles

**Backend Dockerfile**
```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

**Frontend Dockerfile**
```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Frontend nginx.conf**
```nginx
# frontend/nginx.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Step 2: Docker Compose

**docker-compose.yml** (root directory)
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:7
    container_name: kanha-mongo
    restart: always
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: admin123
      MONGO_INITDB_DATABASE: kanha_dental

  backend:
    build: ./backend
    container_name: kanha-backend
    restart: always
    ports:
      - "5000:5000"
    depends_on:
      - mongodb
    environment:
      PORT: 5000
      NODE_ENV: production
      MONGODB_URI: mongodb://admin:admin123@mongodb:27017/kanha_dental?authSource=admin
      JWT_SECRET: your_super_strong_secret_key_min_32_chars_random_string
      JWT_EXPIRES_IN: 7d
      FRONTEND_URL: http://localhost:3000

  frontend:
    build: ./frontend
    container_name: kanha-frontend
    restart: always
    ports:
      - "3000:80"
    depends_on:
      - backend
    environment:
      VITE_API_URL: http://localhost:5000/api

volumes:
  mongo-data:
```

### Step 3: Run with Docker

```bash
# Build and start all services
docker-compose up -d

# Seed database (one-time)
docker exec -it kanha-backend npm run seed

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Access:
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
# MongoDB:  mongodb://localhost:27017
```

---

## ☁️ Option 3: Deploy to Railway

### Backend + Frontend on Railway

**1. Install Railway CLI**
```bash
npm install -g @railway/cli
railway login
```

**2. Deploy Backend**
```bash
cd backend
railway init
railway up

# Add environment variables in Railway dashboard
# Deploy MongoDB from Railway marketplace
```

**3. Deploy Frontend**
```bash
cd ../frontend
railway init
railway up
```

---

## 🔧 Option 4: Traditional VPS (Ubuntu)

### Prerequisites
- Ubuntu 20.04+ server
- Domain name (optional)
- SSH access

### Step 1: Server Setup

```bash
# SSH into server
ssh root@your-server-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod

# Install Nginx
sudo apt install -y nginx

# Install PM2 (process manager)
sudo npm install -g pm2
```

### Step 2: Deploy Backend

```bash
# Clone repository
cd /var/www
sudo git clone https://github.com/yourusername/kanha-dental.git
cd kanha-dental/backend

# Install dependencies
sudo npm install --production

# Create .env file
sudo nano .env
# Add your production environment variables

# Seed database
npm run seed

# Start with PM2
pm2 start src/server.js --name kanha-backend
pm2 save
pm2 startup
```

### Step 3: Deploy Frontend

```bash
cd /var/www/kanha-dental/frontend

# Update .env
sudo nano .env
# VITE_API_URL=https://api.yourdomain.com/api

# Build
npm install
npm run build

# Move build to nginx
sudo mkdir -p /var/www/kanha-frontend
sudo cp -r dist/* /var/www/kanha-frontend/
```

### Step 4: Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/kanha-dental
```

```nginx
# Frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/kanha-frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}

# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/kanha-dental /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 5: SSL with Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```

---

## 🔒 Security Best Practices

### Environment Variables
```bash
# Never commit .env files
# Use strong JWT_SECRET (min 32 random characters)
# Rotate secrets periodically
# Use different secrets for dev/staging/prod
```

### MongoDB Security
```bash
# Enable authentication
# Use strong passwords
# Whitelist specific IPs (not 0.0.0.0/0 in production)
# Regular backups
# Enable encryption at rest
```

### Rate Limiting (Optional)
```javascript
// backend/src/server.js
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later'
});

app.use('/api/', limiter);
```

### Helmet (Security Headers)
```bash
cd backend
npm install helmet

# In server.js
import helmet from 'helmet';
app.use(helmet());
```

---

## 📊 Monitoring & Logging

### PM2 Monitoring
```bash
pm2 monit                    # Real-time monitoring
pm2 logs kanha-backend       # View logs
pm2 restart kanha-backend    # Restart app
pm2 stop kanha-backend       # Stop app
```

### Nginx Logs
```bash
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### MongoDB Logs
```bash
sudo tail -f /var/log/mongodb/mongod.log
```

### Optional: Sentry Error Tracking
```bash
# backend
npm install @sentry/node

# Add to server.js
import * as Sentry from '@sentry/node';
Sentry.init({ dsn: 'your-sentry-dsn' });
```

---

## 🔄 CI/CD with GitHub Actions

**. github/workflows/deploy.yml**
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Render
        run: |
          curl -X POST ${{ secrets.RENDER_DEPLOY_HOOK }}

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          cd frontend
          vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
```

---

## 🗄️ Database Backup

### Automated MongoDB Backup Script
```bash
#!/bin/bash
# backup.sh

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/mongodb"
mkdir -p $BACKUP_DIR

mongodump --uri="mongodb://localhost:27017/kanha_dental" --out="$BACKUP_DIR/backup_$TIMESTAMP"

# Keep only last 7 days
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

```bash
# Make executable
chmod +x backup.sh

# Add to crontab (daily at 2 AM)
crontab -e
0 2 * * * /path/to/backup.sh
```

---

## 🧪 Testing Deployment

### Checklist
- [ ] Can register new user
- [ ] Can login with all roles
- [ ] Can browse products
- [ ] Can add to cart
- [ ] Can checkout and place order
- [ ] Admin can manage products
- [ ] Admin can set bulk pricing
- [ ] Admin can view reports
- [ ] Employee can check-in
- [ ] Employee can create bills
- [ ] SuperAdmin can manage roles
- [ ] All images load correctly
- [ ] Mobile responsive works
- [ ] SSL certificate valid (https)
- [ ] API responses within 2 seconds

---

## 🚨 Troubleshooting

### Backend won't start
```bash
# Check logs
pm2 logs kanha-backend

# Common issues:
# - MongoDB not running: sudo systemctl start mongod
# - Port 5000 in use: lsof -i :5000
# - Missing .env: create .env file
# - Wrong MONGODB_URI: verify connection string
```

### Frontend shows blank page
```bash
# Check browser console
# Common issues:
# - Wrong API URL in .env
# - CORS error: update FRONTEND_URL in backend
# - Build errors: check npm run build output
# - Nginx misconfigured: sudo nginx -t
```

### Database connection failed
```bash
# Check MongoDB status
sudo systemctl status mongod

# Test connection
mongo --eval "db.adminCommand('ping')"

# Check MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log
```

---

## 📞 Support

**Production Issues:**
1. Check logs (PM2, Nginx, MongoDB)
2. Verify environment variables
3. Test API endpoints with curl
4. Check server resources (CPU, RAM, Disk)
5. Review recent deployments

**Need Help?**
- GitHub Issues: Report bugs and request features
- Email: support@kanhadental.com
- Documentation: README.md, API_DOCS.md

---

## ✅ Post-Deployment

- [ ] Set up monitoring alerts
- [ ] Configure automated backups
- [ ] Update DNS records
- [ ] Test all functionality
- [ ] Train admin users
- [ ] Document custom configurations
- [ ] Set up staging environment
- [ ] Plan maintenance window

---

**🎉 Congratulations! Your Kanha Dental Shop is now live in production!**
