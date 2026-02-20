# Vercel Deployment Guide

## Fix for 404 Errors on Vercel

The 404 errors you're experiencing are due to Vercel not knowing how to handle client-side routing in React Router. This has been fixed with the following files:

### 1. vercel.json
This file tells Vercel to redirect all routes to `index.html` so React Router can handle them:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 2. public/_redirects
Backup redirect file for additional compatibility.

### 3. Updated vite.config.ts
Added proper base path and build configuration.

## Deployment Steps

1. **Commit and push your changes:**
   ```bash
   git add .
   git commit -m "Fix Vercel routing for React Router"
   git push
   ```

2. **Redeploy on Vercel:**
   - Go to your Vercel dashboard
   - Click "Redeploy" on your project
   - Or push to your connected Git repository

3. **Test the deployment:**
   - Try accessing different routes directly (e.g., `/dashboard`, `/sales/invoices`)
   - Test on different devices and browsers
   - Clear browser cache if needed

## What This Fixes

- ✅ Direct URL access (e.g., typing `/sales/invoices` in browser)
- ✅ Page refreshes on any route
- ✅ Bookmarking specific pages
- ✅ Sharing links to specific pages
- ✅ Browser back/forward buttons

## Additional Vercel Settings

If you still have issues, check these Vercel settings:

1. **Framework Preset:** Vite
2. **Build Command:** `npm run build`
3. **Output Directory:** `dist`
4. **Install Command:** `npm install`

## Testing Checklist

- [ ] Home page loads correctly
- [ ] Direct navigation to `/dashboard` works
- [ ] Direct navigation to `/sales/invoices` works
- [ ] Direct navigation to `/purchases/vendors` works
- [ ] Page refresh on any route works
- [ ] Works on different devices and browsers
