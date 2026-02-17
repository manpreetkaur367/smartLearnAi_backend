# Deployment Guide - Backend

## 🚀 Quick Deploy Options

### Option 1: Render.com (Recommended - Free Tier)

1. **Create Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub: `manpreetkaur367/smartLearnAi_backend`

3. **Configuration**
   ```
   Name: smartlearn-api
   Environment: Node
   Branch: main
   Build Command: npm install
   Start Command: npm start
   ```

4. **Environment Variables** (Add in Render dashboard)
   ```
   PORT=7777
   NODE_ENV=production
   USE_GROQ=true
   GROQ_API_KEY=your_groq_api_key_here
   FRONTEND_ORIGIN=https://your-frontend-url.vercel.app
   ```

5. **Deploy**
   - Click "Create Web Service"
   - Wait 2-3 minutes
   - Your API will be live at: `https://smartlearn-api.onrender.com`

---

### Option 2: Railway.app (Easy Deploy)

1. **Create Account**
   - Go to https://railway.app
   - Sign in with GitHub

2. **Deploy from GitHub**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose: `manpreetkaur367/smartLearnAi_backend`

3. **Add Environment Variables**
   - Go to project settings
   - Add variables from `.env.example`

4. **Deploy**
   - Automatic deployment on push
   - Get URL: `https://smartlearn-api.up.railway.app`

---

### Option 3: Vercel (Serverless)

1. **Install CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   cd /home/sama/PROJECT....1/server
   vercel
   ```

3. **Configure**
   - Follow prompts
   - Add environment variables in dashboard
   - Production URL: `https://smartlearn-api.vercel.app`

---

### Option 4: Heroku

1. **Install Heroku CLI**
   ```bash
   # Install Heroku CLI
   curl https://cli-assets.heroku.com/install.sh | sh
   ```

2. **Deploy**
   ```bash
   cd /home/sama/PROJECT....1/server
   heroku login
   heroku create smartlearn-api
   
   # Set environment variables
   heroku config:set USE_GROQ=true
   heroku config:set GROQ_API_KEY=your_groq_api_key_here
   heroku config:set FRONTEND_ORIGIN=https://your-frontend.vercel.app
   
   # Deploy
   git push heroku main
   ```

---

## 📝 Pre-Deployment Checklist

### ✅ Required Files
- [x] `package.json` with start script
- [x] `.env.example` for reference
- [x] `.gitignore` (excludes `.env`, `node_modules`)
- [x] `README.md` with setup instructions

### ✅ Environment Variables
```env
PORT=7777
NODE_ENV=production
USE_GROQ=true
GROQ_API_KEY=your_actual_key
FRONTEND_ORIGIN=https://your-frontend-domain.com
```

### ✅ CORS Configuration
Update `FRONTEND_ORIGIN` to match your deployed frontend URL

### ✅ API Keys
- Groq: Free, get from https://console.groq.com/
- Gemini: Free, get from https://makersuite.google.com/
- OpenAI: Paid, get from https://platform.openai.com/

---

## 🧪 Test Deployed API

```bash
# Health check
curl https://your-api-url.com/api/videos/health

# Test content generation
curl -X POST https://your-api-url.com/api/videos/submit \
  -H "Content-Type: application/json" \
  -d '{"transcript":"Test content","title":"Test"}'
```

---

## 🔧 Post-Deployment

### Update Frontend
After deploying backend, update frontend API URL:

```javascript
// client/src/utils/api.js
const baseUrl = 'https://your-backend-url.onrender.com/api';
```

### Monitor Logs
- **Render:** Dashboard → Logs tab
- **Railway:** Project → Deployments → Logs
- **Vercel:** Dashboard → Functions → Logs
- **Heroku:** `heroku logs --tail`

### Set Up Custom Domain (Optional)
- Render: Settings → Custom Domain
- Railway: Settings → Domains
- Vercel: Project Settings → Domains
- Heroku: Settings → Domains

---

## 💡 Tips

1. **Free Tier Limitations:**
   - Render: Spins down after 15 min inactivity (cold starts)
   - Railway: 500 hours/month free
   - Vercel: Serverless, no cold starts
   - Heroku: Requires credit card for free tier

2. **Keep Backend Warm:**
   - Use UptimeRobot or similar to ping health endpoint every 5 min
   - Prevents cold starts on Render

3. **MongoDB (Optional):**
   - App works fine without MongoDB
   - For persistence, use MongoDB Atlas (free tier)
   - Add connection string to `MONGODB_URI`

4. **API Key Security:**
   - Never commit `.env` file
   - Always use environment variables
   - Rotate keys regularly

---

## 🎯 Recommended Setup

**For Learning/Demo:**
- Backend: Render.com (free)
- Frontend: Vercel (free)
- Database: None needed (or MongoDB Atlas free)
- AI: Groq (free, fast)

**For Production:**
- Backend: Railway or Render (paid plans)
- Frontend: Vercel Pro
- Database: MongoDB Atlas (paid)
- AI: OpenAI or Groq (paid for higher limits)

---

## 🆘 Troubleshooting

### Cold Starts (Render)
**Problem:** API slow on first request
**Solution:** Use UptimeRobot to keep warm, or upgrade to paid plan

### CORS Errors
**Problem:** Frontend can't reach backend
**Solution:** Update `FRONTEND_ORIGIN` in environment variables

### API Key Issues
**Problem:** AI not generating content
**Solution:** 
- Check logs for error messages
- Verify API key is valid
- Test locally first: `node test-groq.js`

### Build Failures
**Problem:** Deployment fails
**Solution:**
- Check build logs
- Ensure `npm install` works locally
- Verify Node.js version compatibility

---

**Deployment URL Examples:**
- Render: `https://smartlearn-api.onrender.com`
- Railway: `https://smartlearn-api.up.railway.app`  
- Vercel: `https://smartlearn-api.vercel.app`
- Heroku: `https://smartlearn-api.herokuapp.com`
