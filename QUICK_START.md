# Quick Start Guide

Get the Gestion de Location Immobilière application running in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Firebase account (free tier works)
- Code editor (VS Code recommended)

## Step 1: Install Dependencies (1 min)

```bash
cd gestion-location-immobiliere
npm install
```

## Step 2: Firebase Setup (2 min)

### Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project"
3. Name it: `gestion-location-test`
4. Disable Analytics (optional)
5. Click "Create project"

### Enable Services

**Authentication:**
1. Click "Authentication" → "Get started"
2. Enable "Email/Password"
3. Click "Save"

**Firestore:**
1. Click "Firestore Database" → "Create database"
2. Select "Start in test mode"
3. Choose location (e.g., `europe-west1`)
4. Click "Enable"

### Get Configuration

1. Click the web icon (`</>`) in project overview
2. Register app: `Gestion Location Web`
3. Copy the `firebaseConfig` object

## Step 3: Configure Environment (1 min)

Update `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "AIzaSy...",              // Paste your values here
    authDomain: "your-app.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-app.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
  }
};
```

## Step 4: Run the App (1 min)

```bash
npm start
```

Open browser: `http://localhost:4200`

## Step 5: Create Test User

### Option A: Via Firebase Console
1. Go to Authentication → Users
2. Click "Add user"
3. Email: `test@example.com`
4. Password: `test123456`

### Option B: Via App
1. Click "S'inscrire" (Register)
2. Enter email and password
3. Click "S'inscrire"

## Step 6: Test the App

1. **Login**: Use your test credentials
2. **Add Tenant**: Click "Nouveau locataire"
   - Nom: Jean Dupont
   - Loyer: 850
   - Date: Today
   - Téléphone: +33612345678
   - URL: https://example.com/doc.pdf
3. **View**: See the tenant card appear
4. **Edit**: Click edit icon, modify, save
5. **Delete**: Click delete icon, confirm

## 🎉 You're Done!

The app is now running with:
- ✅ Firebase Authentication
- ✅ Real-time Firestore sync
- ✅ Full CRUD operations
- ✅ Modern UI/UX

## Next Steps

### Customize
- Update colors in `src/styles.scss`
- Modify components in `src/app/features/`
- Add new features in feature modules

### Deploy
See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions.

### Learn More
- [ARCHITECTURE.md](ARCHITECTURE.md) - Understand the structure
- [FIREBASE_SETUP.md](FIREBASE_SETUP.md) - Detailed Firebase guide
- [README.md](README.md) - Full documentation

## Troubleshooting

### Port Already in Use
```bash
ng serve --port 4201
```

### Firebase Not Initialized
- Check environment.ts has correct config
- Verify Firebase project is created
- Ensure services are enabled

### Build Errors
```bash
rm -rf node_modules package-lock.json
npm install
```

### Authentication Errors
- Verify Email/Password is enabled in Firebase Console
- Check Firebase config is correct
- Clear browser cache and try again

## Common Commands

```bash
# Development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Lint code
npm run lint

# Update dependencies
npm update
```

## VS Code Extensions (Recommended)

- Angular Language Service
- ESLint
- Prettier
- Firebase
- GitLens

## Support

- 📖 [Full Documentation](README.md)
- 🏗️ [Architecture Guide](ARCHITECTURE.md)
- 🔥 [Firebase Setup](FIREBASE_SETUP.md)
- 🚀 [Deployment Guide](DEPLOYMENT.md)

---

**Happy Coding! 🚀**
