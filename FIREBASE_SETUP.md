# Firebase Setup Guide

Complete guide to configure Firebase for the Gestion de Location Immobilière application.

The current source code is already wired to the Firebase project `immobilier-d49c1`. If you keep that project, you mainly need to enable the Firebase services and deploy the checked-in config files.

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project"
3. Enter project name: `gestion-location-immobiliere`
4. Disable Google Analytics (optional for this project)
5. Click "Create project"

## Step 2: Register Web App

1. In your Firebase project, click the web icon (`</>`)
2. Register app with nickname: `Gestion Location Web`
3. Don't check "Firebase Hosting" for now
4. Click "Register app"
5. Copy the Firebase configuration object

## Step 3: Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get started"
3. Click on "Email/Password" under Sign-in method
4. Enable "Email/Password"
5. Click "Save"

## Step 4: Create Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create database"
3. Select "Start in test mode" (for development)
4. Choose a location (e.g., `europe-west1`)
5. Click "Enable"

### Firestore Security Rules

Production rules are already versioned in `firestore.rules` and scope tenant records per authenticated user under `users/{uid}/locataires/{locataireId}`.

Deploy them with:

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

## Step 5: Configure Environment Files

The environment files are already configured for `immobilier-d49c1`.

Only update `src/environments/environment.ts` and `src/environments/environment.prod.ts` if you want to point the app to a different Firebase project:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: 'AIzaSy...',              // From Firebase config
    authDomain: 'your-app.firebaseapp.com',
    projectId: 'your-project-id',
    storageBucket: 'your-app.appspot.com',
    messagingSenderId: '123456789',
    appId: '1:123456789:web:abc123'
  }
};
```

The production build now uses `environment.prod.ts` through Angular file replacements.

## Step 6: Create Test User

1. Go to **Authentication** > **Users**
2. Click "Add user"
3. Enter email: `test@example.com`
4. Enter password: `test123456`
5. Click "Add user"

## Step 7: Firestore Indexes

This project already includes `firestore.indexes.json`. Deploy it with the rules command above whenever you change indexes.

## Step 8: Test the Application

1. Run the development server:
   ```bash
   npm start
   ```

2. Navigate to `http://localhost:4200/login`

3. Login with test credentials:
   - Email: `test@example.com`
   - Password: `test123456`

4. You should be redirected to the dashboard

5. Try adding a tenant:
   - Nom: Jean Dupont
   - Loyer: 850
   - Date: Today's date
   - Téléphone: +33612345678
   - URL: https://example.com/document.pdf

## Troubleshooting

### Authentication Errors

**Error**: "Firebase: Error (auth/configuration-not-found)"
- **Solution**: Verify Firebase config in environment files

**Error**: "Firebase: Error (auth/invalid-api-key)"
- **Solution**: Check that apiKey is correct in environment files

### Firestore Errors

**Error**: "Missing or insufficient permissions"
- **Solution**: Check Firestore security rules allow authenticated users

**Error**: "PERMISSION_DENIED"
- **Solution**: Ensure user is logged in and rules are set correctly

### Build Errors

**Error**: "Cannot find module '@angular/fire'"
- **Solution**: Run `npm install @angular/fire firebase`

**Error**: "Module not found: Error: Can't resolve '@angular/material'"
- **Solution**: Run `npm install @angular/material @angular/cdk`

## Production Deployment Checklist

- [ ] Update environment.prod.ts with production Firebase config
- [ ] Deploy `firestore.rules` and `firestore.indexes.json`
- [ ] Enable Firebase App Check for security
- [ ] Set up Firebase Hosting with `firebase deploy`
- [ ] Configure custom domain (optional)
- [ ] Enable Firebase Analytics (optional)
- [ ] Set up backup strategy for Firestore
- [ ] Configure email templates for authentication
- [ ] Test all features in production environment

## Additional Firebase Features (Optional)

### Firebase Storage
For storing PDF files instead of using URLs:

1. Enable Firebase Storage
2. Update security rules
3. Implement file upload in the form
4. Store download URLs in Firestore

### Firebase Functions
For server-side logic:

1. Initialize Firebase Functions
2. Create functions for:
   - Sending email notifications
   - Generating reports
   - Scheduled tasks (payment reminders)

### Firebase Analytics
Track user behavior:

1. Enable Analytics in Firebase Console
2. Add analytics tracking to key actions
3. Monitor user engagement

## Support

For Firebase-specific issues, consult:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Support](https://firebase.google.com/support)
- [Stack Overflow - Firebase](https://stackoverflow.com/questions/tagged/firebase)
