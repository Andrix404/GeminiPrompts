# Gemini AI Prompts Gallery

A web-based gallery for sharing Gemini AI prompts with before and after images. Features a local backend server for data persistence and sharing.

## 🚀 Features

- **Local Backend**: Node.js/Express server with JSON file storage
- **Image Upload**: Share before/after images with your prompts
- **Categories**: Organize prompts by type (Portrait, Landscape, Artistic, Enhancement)
- **Search & Filter**: Find prompts easily
- **Responsive Design**: Works on all devices
- **Real-time Updates**: See new prompts instantly
- **Share Prompts**: Generate shareable links for individual prompts

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

### Alternative Start Methods

```bash
# Using npm
npm run start

# Using node directly
node server.js

# Development mode
npm run dev
```

## 📁 Project Structure

```
gemini-prompts-gallery/
├── index.html          # Main HTML file
├── styles.css          # CSS styles
├── script.js           # Frontend JavaScript
├── server.js           # Backend Node.js server
├── package.json        # Node.js dependencies
├── prompts-data.json   # Data storage file (auto-created)
└── README.md           # This file
```

## 🔧 API Endpoints

The server provides RESTful API endpoints for prompt management:

### GET `/api/prompts`
- **Description**: Retrieve all prompts
- **Response**: JSON array of prompt objects

### POST `/api/prompts`
- **Description**: Create a new prompt
- **Body**: Prompt object (title, prompt, category are required)
- **Response**: Success message with created prompt data

### GET `/api/health`
- **Description**: Check server status
- **Response**: Server health information

## 💾 Data Storage

- **File**: `prompts-data.json` in the project root
- **Format**: JSON with prompts array and metadata
- **Backup**: Automatic localStorage fallback if server fails
- **Capacity**: Stores latest 100 prompts to manage file size

## 🌐 How It Works

1. **Frontend**: User fills out the prompt form in the browser
2. **Upload**: Images are uploaded to ImgBB (free image hosting)
3. **Storage**: Prompt data is sent to your local server
4. **Persistence**: Server saves data to `prompts-data.json`
5. **Sharing**: Anyone with your website link can view all prompts
6. **Real-time**: New prompts appear immediately for all users

## 🚀 Free Online Deployment

### Option 1: Railway (Recommended)

Railway offers **free hosting** for Node.js apps with:
- ✅ 512 MB RAM + 1 GB storage
- ✅ Custom domains
- ✅ Automatic HTTPS
- ✅ PostgreSQL database (optional upgrade)

#### Deploy to Railway:

1. **Create Railway Account**:
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub/GitLab

2. **Deploy from GitHub** (or manual upload):
   ```bash
   # Upload your project files to a GitHub repository
   # Or deploy directly from Railway dashboard
   ```

3. **Railway Deployment Steps**:
   - Click "New Project" → "Deploy from GitHub"
   - Connect your repository
   - Railway auto-detects Node.js and installs dependencies
   - Your app will be live at `https://your-app.railway.app`

#### Railway Dashboard Setup:
- Go to your project settings
- Add environment variable: `PORT=3000`
- Deploy and check logs in Railway dashboard

### Option 2: Render

1. **Create Render Account**:
   - Go to [render.com](https://render.com)
   - Sign up (free tier available)

2. **Create New Web Service**:
   - Connect your GitHub repository
   - Set build command: `npm install`
   - Set start command: `npm start`
   - Free tier: 512 MB RAM, sleeps after inactivity

### Option 3: Heroku (Legacy)

1. **Install Heroku CLI**:
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Deploy to Heroku**:
   ```bash
   heroku create your-app-name
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

## 📝 Production Configuration

### Environment Variables
Create a `.env` file for production settings:

```env
NODE_ENV=production
PORT=3000
# Add other environment variables as needed
```

### Update Frontend URLs
If deploying to a custom domain, update the JavaScript API calls in `script.js`:

```javascript
// Replace relative URLs with your deployed domain
const API_BASE = window.location.origin;

// Use in fetch calls:
fetch(`${API_BASE}/api/prompts`)
```

## 🌍 Live Deployment Benefits

- **Global Access**: Anyone can visit your prompt gallery
- **Persistent Storage**: Prompts saved permanently online
- **Community Building**: Others can contribute prompts
- **Shareable Link**: Single URL for your entire gallery
- **Mobile Friendly**: Works on all devices worldwide

## 🔧 Monitoring & Maintenance

### Check Logs:
- **Railway**: View logs in dashboard → Deployments → View Logs
- **Render**: Monitor → Logs
- **Heroku**: `heroku logs --tail`

### Update Your App:
```bash
# Make changes locally
git add .
git commit -m "Update prompts gallery"
git push origin main
# Auto-deploys on Railway/Render
```

### Database Upgrade (Optional):
- **Railway**: Add PostgreSQL from dashboard (free tier available)
- **Render**: Add managed database service
- Update `server.js` to use database instead of JSON file

## 🚨 Important Notes

- **ImgBB API Key**: Consider getting your own free API key for production
- **Rate Limits**: Monitor API usage as your gallery grows
- **Backup**: Consider regular backups of `prompts-data.json`
- **Domain**: Add custom domain through your hosting provider

---

**Your prompt gallery is ready for the world! 🌍✨**

## How to Use

1. **View Prompts**: Browse the gallery to see before/after comparisons
2. **Share Your Prompt**:
   - Click "Share Prompt" button
   - Fill in the prompt details
   - Upload before and after images (auto-uploads to free storage)
   - Select appropriate category
   - Submit to share with the community
3. **Share Prompts**: Click the "Share This Prompt" button that appears after submission
4. **Import Prompts**: Open shared prompt links to view and import them
5. **Search & Filter**: Use the search bar or filter buttons to find specific content

## File Structure

```
/
├── index.html          # Main HTML file
├── styles.css          # All styling and responsive design
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Technologies Used

- **HTML5**: Semantic markup and modern structure
- **CSS3**: Flexbox, Grid, animations, glassmorphism effects, and responsive design
- **Vanilla JavaScript**: No frameworks, pure JS for all functionality including API integrations
- **ImgBB API**: Free image hosting and storage service
- **JSONBlob API**: Free online JSON storage for prompt data
- **Font Awesome**: Icons for better UX
- **Local Storage API**: Client-side data persistence and caching
- **Clipboard API**: Modern browser clipboard integration for sharing

## Sample Prompts Included

The site comes with 3 sample prompts showcasing different types of Gemini AI transformations:
- Vintage Portrait Effect
- Cyberpunk Cityscape
- Oil Painting Style

## Online Storage Integration

This website now includes **free online storage** for images and prompts:

### 🖼️ Image Storage (ImgBB)
- **Free API**: Images uploaded to ImgBB (32MB limit per image)
- **Permanent URLs**: Direct image links that never expire
- **No Authentication**: Simple API with demo key included
- **Automatic Upload**: Images upload when you submit prompts

### 💾 Prompt Storage (JSONBlob)
- **Free JSON Storage**: Prompts stored online at JSONBlob.com
- **Persistent Data**: Prompts survive browser cache clearing
- **Shareable Links**: Create shareable URLs for your prompts
- **Automatic Sync**: New prompts automatically saved online

### 🔗 Sharing System
- **Share Prompts**: Share any prompt with a single click
- **Copy Link**: Automatically copies shareable URL to clipboard
- **Import Prompts**: Load shared prompts from URLs
- **Base64 Encoding**: Safe sharing of prompt data in URLs

## 🚀 Hosting Setup (Ready to Deploy!)

### ✅ Zero Configuration Required
- **ImgBB**: Demo API key included (works immediately)
- **JSONBlob**: No API key needed (completely free)
- **Ready to Host**: Upload to any hosting platform instantly

### 🌐 Free Hosting Options
- **Netlify**: Drag & drop deployment (recommended)
- **Vercel**: GitHub integration, instant deployment
- **GitHub Pages**: Host directly from repository
- **Surge.sh**: Simple static hosting with custom domains

### 📁 Quick Deployment
1. **Upload Files**: Upload `index.html`, `styles.css`, `script.js` to hosting
2. **Live Website**: Works immediately with online storage
3. **Community Ready**: All users share the same prompt collection

## 📱 How to Use

### Sharing Your Prompts
1. **Submit a Prompt**: Click "Share Prompt" and fill the form
2. **Upload Images**: Select before/after images (auto-uploads to ImgBB)
3. **Automatic Saving**: Prompt saves to JSONBlob online storage
4. **Share Button Appears**: Click the purple "Share This Prompt" button
5. **Copy Link**: Shareable URL automatically copied to clipboard
6. **Send to Friends**: Others can view and import your prompt

### Importing Shared Prompts
1. **Get Share Link**: From someone who shared a prompt
2. **Open Link**: Website automatically detects and shows the prompt
3. **View Details**: See before/after images and prompt text
4. **Import**: Click "Import This Prompt" to add to your collection
5. **Ready to Use**: Prompt appears in your gallery immediately

## Future Enhancements

- Multi-user support with user authentication
- Prompt ratings and comments system
- Advanced search with tags and AI-powered recommendations
- Social sharing features
- Prompt versioning and updates
- Community features and user profiles

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Getting Started

### 🎯 Local Development
Simply open `index.html` in any modern web browser. No build process or dependencies required!

### 🌐 Live Deployment
1. **Choose Hosting**: Pick any static hosting platform
2. **Upload Files**: Upload the 3 files (index.html, styles.css, script.js)
3. **Go Live**: Website works immediately with full online functionality
4. **Share URL**: Anyone can access and contribute to the prompt collection

### 📊 What Happens When Hosted
- **Community Collection**: All users see and add to the same prompt gallery
- **Persistent Storage**: Prompts remain available even after browser restart
- **Real-time Updates**: New prompts appear for all users instantly
- **Global Access**: Accessible from anywhere in the world

---

*Built for the Gemini AI community to share creative prompts and inspire others with AI-powered image transformations.*