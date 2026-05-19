# Setup and Deployment Guide

Complete guide to setting up and deploying the Sales Forecasting Dashboard.

## Prerequisites

- **Node.js:** 18.17+ (LTS recommended)
- **Package Manager:** pnpm 8.0+
- **Git:** 2.0+
- **Backend API:** Running on http://127.0.0.1:8000
 - **Backend API:** Running on https://forecastingbackend-production.up.railway.app

## Local Development Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd sales-forecasting-dashboard
```

### 2. Install Dependencies
```bash
pnpm install
```

### 3. Environment Configuration
Create `.env.local` file in project root:

```bash
# Required
NEXT_PUBLIC_API_BASE_URL=https://forecastingbackend-production.up.railway.app/api

# Optional - for analytics and monitoring
NEXT_PUBLIC_GA_ID=
SENTRY_DSN=
```

### 4. Start Development Server
```bash
pnpm dev
```

Server runs at: `http://localhost:3000`

### 5. Access Application
- **Frontend:** http://localhost:3000
- **Login:** Use test credentials or create new account
 - **API:** https://forecastingbackend-production.up.railway.app (backend required)

## Backend API Setup

The application requires a running backend API. Follow these steps:

### 1. Ensure Backend is Running
```bash
 # Backend should be accessible at:
 https://forecastingbackend-production.up.railway.app/api

 # Test connection:
 curl https://forecastingbackend-production.up.railway.app/api/health
```

### 2. Database Setup
Ensure your backend has:
- Users table with authentication
- Products table
- Sales table
- AI insights and recommendations endpoints

### 3. Sample Data (Optional)
Create test data in your backend for development:

```sql
-- Sample product
INSERT INTO products (name, price, stock) 
VALUES ('Test Product', 99.99, 100);

-- Sample sale
INSERT INTO sales (product_id, quantity, amount, region, sale_date)
VALUES (1, 10, 999.90, 'North America', NOW());
```

## Project Structure

```
sales-forecasting-dashboard/
├── app/                          # Next.js app directory
│   ├── dashboard/               # Protected dashboard pages
│   │   ├── page.tsx            # Main dashboard
│   │   ├── products/           # Products management
│   │   ├── sales/              # Sales tracking
│   │   ├── ai/                 # AI forecasting
│   │   └── analytics/          # Advanced analytics
│   ├── login/                  # Login page
│   ├── register/               # Registration page
│   ├── [error-pages]/          # Error pages (404, 401, 403)
│   ├── layout.tsx              # Root layout
│   ├── globals.css             # Global styles
│   └── page.tsx                # Home redirect
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── error-boundary.tsx      # Error boundary
│   ├── empty-state.tsx         # Empty state UI
│   └── [other components]
├── lib/
│   ├── api-client.ts          # API client
│   ├── auth-context.tsx       # Auth state
│   ├── error-handler.ts       # Error utilities
│   └── utils.ts               # Utility functions
├── hooks/                      # Custom React hooks
├── docs/                       # Documentation
│   ├── API.md                 # API reference
│   ├── COMPONENTS.md          # Component guide
│   ├── ERROR_HANDLING.md      # Error handling guide
│   └── SETUP.md              # This file
├── public/                     # Static assets
├── .env.local                 # Environment variables (local)
├── package.json               # Dependencies
├── tsconfig.json              # TypeScript config
├── next.config.mjs            # Next.js config
└── README.md                  # Project readme
```

## Configuration

### Environment Variables

**Required:**
```bash
NEXT_PUBLIC_API_BASE_URL=https://forecastingbackend-production.up.railway.app/api
```

**Optional:**
```bash
# Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXX

# Error tracking
SENTRY_DSN=https://...@sentry.io/...

# Feature flags
NEXT_PUBLIC_ENABLE_FORECAST=true
```

### TypeScript Configuration
No changes needed - uses default Next.js TypeScript setup.

### Tailwind CSS Configuration
Configured in `app/globals.css` with:
- Dark theme by default
- Custom design tokens (colors, spacing, radius)
- Responsive breakpoints (sm, md, lg, xl, 2xl)

## Development Workflow

### Code Style
- **Language:** TypeScript
- **Formatter:** Prettier
- **Linter:** ESLint

### Running Development Server
```bash
pnpm dev
```

### Building for Production
```bash
pnpm build
```

### Starting Production Build
```bash
pnpm start
```

### Type Checking
```bash
pnpm type-check
```

### Linting
```bash
pnpm lint
```

## Database Considerations

### Required Tables

#### users
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### products
```sql
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INT DEFAULT 0,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

#### sales
```sql
CREATE TABLE sales (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  region VARCHAR(100),
  sale_date DATE NOT NULL,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## Deployment

### Vercel (Recommended)

#### 1. Connect Repository
```bash
vercel link
```

#### 2. Set Environment Variables
In Vercel dashboard:
1. Go to Settings → Environment Variables
2. Add `NEXT_PUBLIC_API_BASE_URL` pointing to your API

#### 3. Deploy
```bash
vercel deploy
```

Or push to GitHub and enable auto-deployment.

### Docker Deployment

#### 1. Create Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Copy source
COPY . .

# Build
RUN pnpm build

# Expose port
EXPOSE 3000

# Start
CMD ["pnpm", "start"]
```

#### 2. Create .dockerignore
```
node_modules
.next
.git
.gitignore
README.md
.env
.env.local
.env.*.local
```

#### 3. Build and Run
```bash
# Build
docker build -t sales-dashboard .

# Run
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_BASE_URL=https://forecastingbackend-production.up.railway.app/api \
  sales-dashboard
```

### AWS Deployment

#### Using Amplify
```bash
# Install CLI
npm install -g @aws-amplify/cli

# Initialize
amplify init

# Deploy
amplify publish
```

#### Using EC2
1. Launch EC2 instance (Node.js 18+)
2. Clone repository
3. Install dependencies: `pnpm install`
4. Build: `pnpm build`
5. Start: `pnpm start`
6. Set up reverse proxy (Nginx)

### Traditional VPS

#### 1. SSH into Server
```bash
ssh user@your-server.com
```

#### 2. Install Node.js
```bash
curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pnpm
```

#### 3. Clone and Deploy
```bash
cd /var/www
git clone <repo-url>
cd sales-forecasting-dashboard
pnpm install
pnpm build
```

#### 4. Set Up Process Manager (PM2)
```bash
sudo npm install -g pm2

# Start application
pm2 start "pnpm start" --name "sales-dashboard"

# Save and restart on reboot
pm2 startup
pm2 save
```

#### 5. Configure Nginx Reverse Proxy
```nginx
server {
  listen 80;
  server_name your-domain.com;

  location / {
    proxy_pass http://localhost:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

#### 6. SSL Certificate (Let's Encrypt)
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Environment-Specific Configuration

### Development
```bash
NEXT_PUBLIC_API_BASE_URL=https://forecastingbackend-production.up.railway.app/api
NODE_ENV=development
```

### Staging
```bash
NEXT_PUBLIC_API_BASE_URL=https://api-staging.example.com/api
NODE_ENV=production
```

### Production
```bash
NEXT_PUBLIC_API_BASE_URL=https://api.example.com/api
NODE_ENV=production
```

## Performance Optimization

### Image Optimization
Next.js automatically optimizes images. Use the Image component:
```typescript
import Image from 'next/image';
```

### Code Splitting
Next.js automatically code-splits at the page level.

### Caching
- **Browser Cache:** Images, CSS, JS cached by browser
- **CDN Cache:** Vercel automatically caches at edge
- **API Cache:** Use SWR for client-side caching

### Database Indexes
Create indexes for common queries:
```sql
CREATE INDEX idx_user_id ON products(user_id);
CREATE INDEX idx_sale_date ON sales(sale_date);
CREATE INDEX idx_region ON sales(region);
```

## Monitoring

### Error Tracking (Optional)
Integrate Sentry for error monitoring:

```typescript
// pages/_app.tsx
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

### Logs
- **Development:** Console logs and browser DevTools
- **Production:** Check server logs and Vercel dashboard

### Health Checks
Test API connection:
```bash
curl https://forecastingbackend-production.up.railway.app/api/health
```

## Troubleshooting

### Port Already in Use
```bash
# Find and kill process
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 pnpm dev
```

### API Connection Error
```bash
# Check if API is running
curl https://forecastingbackend-production.up.railway.app/api

# Update API URL in .env.local
NEXT_PUBLIC_API_BASE_URL=https://forecastingbackend-production.up.railway.app/api
```

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### TypeScript Errors
```bash
# Run type check
pnpm type-check

# Generate types
pnpm next build
```

### Build Fails
```bash
# Clean build artifacts
rm -rf .next

# Rebuild
pnpm build
```

## Security Checklist

- [ ] Set `NEXT_PUBLIC_API_BASE_URL` to HTTPS in production
- [ ] Use strong JWT secret in backend
- [ ] Enable CORS properly in backend
- [ ] Validate all user inputs
- [ ] Never commit `.env.local`
- [ ] Use HTTPS for all connections
- [ ] Update dependencies regularly: `pnpm update`
- [ ] Enable security headers
- [ ] Implement rate limiting
- [ ] Regular security audits: `pnpm audit`

## Performance Checklist

- [ ] Enable gzip compression
- [ ] Optimize images
- [ ] Use CDN for static assets
- [ ] Implement caching strategy
- [ ] Monitor Core Web Vitals
- [ ] Optimize bundle size
- [ ] Enable lazy loading
- [ ] Use production build: `NODE_ENV=production`

## Migration from Local to Production

### 1. Update Environment Variables
Change `NEXT_PUBLIC_API_BASE_URL` to production API URL.

### 2. Build Locally
```bash
pnpm build
```

### 3. Test Production Build
```bash
pnpm start
```

### 4. Deploy
Use appropriate deployment method for your platform.

### 5. Verify
- Test all features in production
- Check error pages
- Monitor API calls
- Review logs

## Getting Help

- **Documentation:** See `docs/` folder
- **API Reference:** `docs/API.md`
- **Component Guide:** `docs/COMPONENTS.md`
- **Error Handling:** `docs/ERROR_HANDLING.md`
- **Issues:** Check GitHub issues
- **Support:** Contact support@example.com
