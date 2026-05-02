# Deployment Guide

Complete guide for deploying the Gestion de Location Immobilière application to production.

The repository already contains the Firebase project mapping in `.firebaserc`, the hosting configuration in `firebase.json`, and the Firestore rules/indexes files.

## Pre-Deployment Checklist

- [ ] Firebase project configured
- [ ] Environment variables verified for the target Firebase project
- [ ] Firestore security rules deployed from `firestore.rules`
- [ ] Authentication configured
- [ ] Application tested locally
- [ ] Build succeeds without errors
- [ ] All features working as expected

## Deployment Options

### Option 1: Firebase Hosting (Recommended)

Firebase Hosting provides fast, secure hosting for web apps with global CDN.

#### Step 1: Install Firebase CLI

```bash
npm install -g firebase-tools
```

#### Step 2: Login to Firebase

```bash
firebase login
```

#### Step 3: Review checked-in `firebase.json`

```json
{
  "hosting": {
    "public": "dist/gestion-location-immobiliere/browser",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      },
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

#### Step 4: Build for Production

```bash
npm run build:prod
```

#### Step 5: Deploy

```bash
firebase deploy
```

Your app will be available at: `https://your-project-id.web.app`

#### Step 7: Custom Domain (Optional)

1. Go to Firebase Console > Hosting
2. Click "Add custom domain"
3. Follow the instructions to verify domain ownership
4. Update DNS records as instructed
5. Wait for SSL certificate provisioning (can take up to 24 hours)

---

### Option 2: Netlify

Netlify offers continuous deployment from Git repositories.

#### Step 1: Build Configuration

Create `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist/gestion-location-immobiliere/browser"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### Step 2: Deploy via Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

#### Step 3: Deploy via Git

1. Push code to GitHub/GitLab/Bitbucket
2. Go to [Netlify](https://app.netlify.com)
3. Click "New site from Git"
4. Connect your repository
5. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist/gestion-location-immobiliere/browser`
6. Click "Deploy site"

---

### Option 3: Vercel

Vercel provides zero-configuration deployment for Angular apps.

#### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

#### Step 2: Deploy

```bash
vercel
```

Follow the prompts:
- Set up and deploy: **Yes**
- Which scope: Select your account
- Link to existing project: **No**
- Project name: `gestion-location-immobiliere`
- Directory: `./`
- Override settings: **No**

#### Step 3: Production Deployment

```bash
vercel --prod
```

---

### Option 4: Traditional Web Server (Apache/Nginx)

#### Apache Configuration

Create `.htaccess` in the build output directory:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

#### Nginx Configuration

```nginx
server {
  listen 80;
  server_name your-domain.com;
  root /var/www/gestion-location-immobiliere;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  # Cache static assets
  location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }
}
```

---

## Environment Configuration

### Production Environment File

Verify `src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  firebase: {
    apiKey: 'AIzaSyBFefLR3wvaSx6wwup55FTatYQnhbiiEkU',
    authDomain: 'immobilier-d49c1.firebaseapp.com',
    projectId: 'immobilier-d49c1',
    storageBucket: 'immobilier-d49c1.firebasestorage.app',
    messagingSenderId: '597788974666',
    appId: '1:597788974666:web:444e86e72a6c8b46ba10b3'
  }
};
```

### Build with Production Configuration

```bash
ng build --configuration production
```

This will:
- Enable production mode
- Minify code
- Remove source maps
- Optimize bundle size
- Use production environment variables

---

## Security Hardening

### 1. Firestore Security Rules

Deploy the checked-in production rules:

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

### 2. Firebase App Check

Enable App Check for additional security:

```bash
firebase init appcheck
```

### 3. Content Security Policy

Add CSP headers in hosting configuration:

```json
{
  "headers": [
    {
      "source": "**",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com"
        }
      ]
    }
  ]
}
```

---

## Performance Optimization

### 1. Enable Compression

Firebase Hosting automatically compresses files. For other hosts:

**Nginx:**
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
```

### 2. Enable HTTP/2

Most modern hosting platforms enable HTTP/2 by default.

### 3. Lazy Loading

Already implemented in the application via lazy-loaded modules.

### 4. Bundle Analysis

Analyze bundle size:

```bash
npm install -g webpack-bundle-analyzer
ng build --stats-json
webpack-bundle-analyzer dist/gestion-location-immobiliere/browser/stats.json
```

---

## Monitoring and Analytics

### 1. Firebase Analytics

Enable in Firebase Console:
- Go to Analytics
- Enable Google Analytics
- Follow setup instructions

### 2. Error Tracking

Consider integrating:
- **Sentry**: For error tracking
- **LogRocket**: For session replay
- **Firebase Crashlytics**: For crash reporting

### 3. Performance Monitoring

Enable Firebase Performance Monitoring:

```bash
npm install firebase
```

Add to `app.module.ts`:
```typescript
import { providePerformance, getPerformance } from '@angular/fire/performance';

providers: [
  providePerformance(() => getPerformance())
]
```

---

## Continuous Deployment

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches:
      - main

jobs:
  build_and_deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Deploy to Firebase
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: your-project-id
```

---

## Backup Strategy

### 1. Firestore Backup

Set up automated backups:

```bash
gcloud firestore export gs://your-bucket-name
```

### 2. Schedule Regular Backups

Use Cloud Scheduler to automate:
- Daily backups
- Weekly full exports
- Monthly archives

---

## Rollback Strategy

### Firebase Hosting Rollback

```bash
firebase hosting:rollback
```

### Git-based Rollback

```bash
git revert HEAD
git push origin main
```

---

## Post-Deployment Verification

### Checklist

- [ ] Application loads correctly
- [ ] Authentication works
- [ ] CRUD operations function properly
- [ ] Real-time updates working
- [ ] Mobile responsive
- [ ] No console errors
- [ ] SSL certificate active
- [ ] Custom domain working (if configured)
- [ ] Analytics tracking
- [ ] Performance acceptable

### Testing Commands

```bash
# Check SSL
curl -I https://your-domain.com

# Check response time
curl -w "@curl-format.txt" -o /dev/null -s https://your-domain.com

# Lighthouse audit
npx lighthouse https://your-domain.com --view
```

---

## Troubleshooting

### Build Fails

**Issue**: TypeScript errors
**Solution**: Run `ng build` locally first, fix all errors

**Issue**: Out of memory
**Solution**: Increase Node memory: `NODE_OPTIONS=--max_old_space_size=4096 ng build`

### Deployment Fails

**Issue**: Firebase CLI not authenticated
**Solution**: Run `firebase login` again

**Issue**: Wrong directory
**Solution**: Verify `firebase.json` public directory path

### Runtime Errors

**Issue**: 404 on refresh
**Solution**: Ensure SPA rewrite rules are configured

**Issue**: Firebase not initialized
**Solution**: Check environment.prod.ts configuration

---

## Maintenance

### Regular Tasks

- **Weekly**: Check error logs
- **Monthly**: Review analytics
- **Quarterly**: Update dependencies
- **Annually**: Review security rules

### Update Dependencies

```bash
npm outdated
npm update
ng update @angular/cli @angular/core
```

---

## Support

For deployment issues:
- [Firebase Hosting Docs](https://firebase.google.com/docs/hosting)
- [Angular Deployment Guide](https://angular.dev/tools/cli/deployment)
- [Stack Overflow](https://stackoverflow.com)
