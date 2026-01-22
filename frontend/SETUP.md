# Frontend Setup Guide

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Modern browser (Chrome, Firefox, Edge)
- Webcam access

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5001
```

### 3. Start Development Server

```bash
npm run dev
```

Open `http://localhost:3000`

## 📦 Available Scripts

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 🔧 Configuration

### Vite Config (`vite.config.js`)

```javascript
export default defineConfig({
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:5001'
    }
  }
})
```

### Tailwind Config (`tailwind.config.js`)

Customize colors, fonts, and theme in this file.

## 🌐 Browser Support

- Chrome >= 90
- Firefox >= 88
- Safari >= 14
- Edge >= 90

## 📱 Camera Permissions

### Chrome
1. Click lock icon in address bar
2. Allow camera access
3. Reload page

### Firefox
1. Click shield icon
2. Allow camera
3. Reload page

## 🐛 Common Issues

### Issue: Camera not detected

**Solution:**
- Check if camera is connected
- Close other apps using camera
- Check browser permissions
- Try different browser

### Issue: Backend connection failed

**Solution:**
```bash
# Check if backend is running
curl http://localhost:5001/status

# Check CORS settings in backend
# Add to Flask app:
from flask_cors import CORS
CORS(app)
```

### Issue: Build fails

**Solution:**
```bash
# Clear cache
rm -rf node_modules
rm package-lock.json
npm install

# Or use
npm ci
```

## 🔐 HTTPS for Production

For production, use HTTPS:

```bash
# Using Vite with HTTPS
npm run dev -- --https

# Or configure in vite.config.js
server: {
  https: true
}
```

## 📊 Performance Tips

1. **Optimize images**: Use WebP format
2. **Lazy load components**: Use React.lazy()
3. **Reduce bundle size**: Check with `npm run build`
4. **Enable compression**: Use gzip/brotli

## 🚀 Deployment

### Vercel
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Upload dist/ folder
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## 📚 Learn More

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Axios](https://axios-http.com)
