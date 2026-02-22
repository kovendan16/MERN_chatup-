# Deployment Guide

This guide will walk you through deploying Text Me Up to production.

## Prerequisites

- GitHub account
- Render account (for backend)
- Vercel account (for frontend)
- MongoDB Atlas account
- Cloudinary account
- Gmail account (for SMTP)

## Step 1: Database Setup (MongoDB Atlas)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier available)
3. Create a database user
4. Add your IP to the network access list (or allow all IPs for production)
5. Get your connection string

## Step 2: File Storage Setup (Cloudinary)

1. Go to [Cloudinary](https://cloudinary.com)
2. Create a free account
3. Get your Cloud Name, API Key, and API Secret from the dashboard

## Step 3: Email Setup (Gmail)

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. Save this password for later

## Step 4: Backend Deployment (Render)

### Option A: Deploy from GitHub

1. Push your code to GitHub
2. Go to [Render](https://render.com)
3. Click "New" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: text-me-up-server
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: `server`

6. Add Environment Variables:
   ```
   NODE_ENV=production
   PORT=10000
   CLIENT_URL=https://your-frontend-url.vercel.app
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRE=7d
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_EMAIL=your_email@gmail.com
   SMTP_PASSWORD=your_gmail_app_password
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

7. Click "Create Web Service"

### Option B: Deploy using Render Blueprint

Create a `render.yaml` file in your repository root:

```yaml
services:
  - type: web
    name: text-me-up-server
    env: node
    rootDir: server
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: MONGODB_URI
        sync: false
      - key: JWT_SECRET
        generateValue: true
      - key: SMTP_EMAIL
        sync: false
      - key: SMTP_PASSWORD
        sync: false
      - key: CLOUDINARY_CLOUD_NAME
        sync: false
      - key: CLOUDINARY_API_KEY
        sync: false
      - key: CLOUDINARY_API_SECRET
        sync: false
```

## Step 5: Frontend Deployment (Vercel)

### Option A: Deploy using Vercel CLI

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Navigate to client directory:
   ```bash
   cd client
   ```

3. Deploy:
   ```bash
   vercel
   ```

4. Follow the prompts and configure:
   - Set framework preset to "Vite"
   - Set root directory to `client`

5. Add Environment Variables in Vercel Dashboard:
   ```
   VITE_API_URL=https://your-render-url.onrender.com/api
   VITE_SOCKET_URL=https://your-render-url.onrender.com
   ```

### Option B: Deploy from GitHub

1. Go to [Vercel](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

5. Add Environment Variables:
   ```
   VITE_API_URL=https://your-render-url.onrender.com/api
   VITE_SOCKET_URL=https://your-render-url.onrender.com
   ```

6. Click "Deploy"

## Step 6: Update CORS

After deployment, update your backend's CORS configuration:

In `server/server.js`, update:
```javascript
app.use(cors({
  origin: 'https://your-frontend-url.vercel.app',
  credentials: true
}));
```

## Step 7: Configure WebRTC (Optional)

For production WebRTC calls, you may need a TURN server. Options:

### Free TURN Servers
- [Metered.ca](https://www.metered.ca) - Free tier available
- [Twilio](https://www.twilio.com/stun-turn) - Paid but reliable

### Self-hosted TURN (coturn)
```bash
# Install coturn on a VPS
sudo apt-get install coturn

# Configure /etc/turnserver.conf
```

Update `client/src/hooks/useWebRTC.js` with your TURN credentials.

## Step 8: SSL/HTTPS

Both Render and Vercel provide free SSL certificates automatically. No additional configuration needed.

## Step 9: Monitoring (Optional)

Set up monitoring for your production app:

### Backend Monitoring
- [LogRocket](https://logrocket.com)
- [Sentry](https://sentry.io)

### Uptime Monitoring
- [UptimeRobot](https://uptimerobot.com) - Free tier available

## Environment Variables Summary

### Backend (.env)
```env
NODE_ENV=production
PORT=10000
CLIENT_URL=https://your-frontend.vercel.app

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/text-me-up

# JWT
JWT_SECRET=your-super-secret-random-string
JWT_EXPIRE=7d

# Email (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-16-char-app-password
FROM_NAME=Text Me Up
FROM_EMAIL=noreply@textmeup.com

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# WebRTC (optional)
TURN_SERVER=turn:your-turn-server.com:3478
TURN_USERNAME=your-turn-username
TURN_PASSWORD=your-turn-password
```

### Frontend (.env)
```env
VITE_API_URL=https://your-backend.onrender.com/api
VITE_SOCKET_URL=https://your-backend.onrender.com
```

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure `CLIENT_URL` matches your frontend URL exactly
   - Check for trailing slashes

2. **WebSocket Connection Failed**
   - Verify `VITE_SOCKET_URL` is correct
   - Check that Socket.io is configured for the correct transport

3. **File Uploads Not Working**
   - Verify Cloudinary credentials
   - Check file size limits

4. **Emails Not Sending**
   - Verify Gmail app password (not your regular password)
   - Check SMTP settings

5. **Database Connection Failed**
   - Whitelist all IPs in MongoDB Atlas (0.0.0.0/0)
   - Verify connection string format

## Performance Optimization

### Backend
- Enable gzip compression (already configured)
- Use Redis for session storage (optional)
- Implement rate limiting (already configured)

### Frontend
- Enable service worker for PWA
- Lazy load routes
- Optimize images before upload

## Security Checklist

- [ ] JWT secret is strong and random
- [ ] Passwords are hashed with bcrypt
- [ ] Rate limiting is enabled
- [ ] CORS is properly configured
- [ ] File uploads are validated
- [ ] Input validation on all endpoints
- [ ] HTTPS is enforced
- [ ] Environment variables are secure

## Support

For issues or questions:
- Create an issue on GitHub
- Check the documentation
- Review the troubleshooting section

---

Happy deploying! 🚀
