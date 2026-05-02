# Gestion de Location Immobilière

A production-ready Angular 20 application for property rental management with Firebase Authentication, Firestore, and Firebase Hosting configuration.

## 🎯 Features

- **Real-time Tenant Management**: Add, edit, and delete tenants with live Firestore synchronization
- **Firebase Authentication**: Secure email/password authentication
- **Per-User Firestore Isolation**: Each account only accesses its own tenant data
- **Modern UI/UX**: Clean, minimalist SaaS dashboard with Angular Material
- **Reactive State Management**: Angular Signals for optimal performance
- **Modular Architecture**: Feature-based structure for maintainability
- **Form Validation**: Comprehensive validation with user-friendly error messages
- **Responsive Design**: Mobile-first approach with elegant layouts

## 🏗️ Architecture

```
src/app/
├── core/                    # Singleton services, guards
│   ├── services/
│   │   └── auth.service.ts
│   └── guards/
│       └── auth.guard.ts
├── features/                # Feature modules
│   ├── auth/
│   │   ├── pages/
│   │   │   ├── login/
│   │   │   └── register/
│   │   └── auth.module.ts
│   └── locataires/
│       ├── components/
│       │   ├── locataire-list/
│       │   ├── locataire-card/
│       │   └── locataire-form/
│       ├── pages/
│       │   └── dashboard/
│       ├── services/
│       │   └── locataire.service.ts
│       └── locataires.module.ts
├── shared/                  # Shared components, directives, pipes
│   ├── components/
│   │   ├── confirm-dialog/
│   │   └── form-dialog/
│   └── shared.module.ts
└── models/                  # TypeScript interfaces
    └── locataire.model.ts
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase account

### Installation

1. **Clone the repository**
   ```bash
   cd gestion-location-immobiliere
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Verify Firebase services**

   This repository is already configured for the Firebase project `immobilier-d49c1`.

   Ensure these services are enabled in the Firebase console:
   - Authentication with Email/Password
   - Firestore Database
   - Firebase Hosting

   The repo also includes:
   - `firebase.json`
   - `.firebaserc`
   - `firestore.rules`
   - `firestore.indexes.json`

4. **Run the development server**
   ```bash
   npm start
   ```
   
   Navigate to `http://localhost:4200/`

## 📊 Data Model

### Locataire (Tenant)

```typescript
interface Locataire {
  id?: string;
  nom: string;                    // Tenant name
  loyer: number;                  // Monthly rent amount
  datePaiement: Timestamp | Date; // Payment date
  etatLieuxUrl: string;          // PDF link for inventory
  telephone: string;              // Phone number
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
}
```

## 🎨 Design System

### Color Palette
- **Primary**: #6366f1 (Indigo)
- **Success**: #10b981 (Green)
- **Error**: #ef4444 (Red)
- **Neutral**: #1a1a1a, #6b7280, #f9fafb

### Spacing Scale
- Base unit: 4px
- Scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 80

### Typography
- Font Family: Inter
- Weights: 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold)

## 🔐 Authentication Flow

1. User registers with email/password
2. Firebase creates authenticated user
3. User is redirected to dashboard
4. Auth guard protects dashboard routes
5. User can logout from dashboard

## 🔥 Firestore Structure

```
users
  └── {uid}
      └── locataires
          └── {locataireId}
              ├── nom: string
              ├── loyer: number
              ├── datePaiement: timestamp
              ├── etatLieuxUrl: string
              ├── telephone: string
              ├── createdAt: timestamp
              └── updatedAt: timestamp
```

## 📱 Features Breakdown

### Dashboard
- Real-time tenant list with card layout
- Summary statistics (total tenants, monthly revenue)
- Add new tenant button
- Empty state design

### Tenant Management
- **Create**: Form with validation
- **Read**: Real-time Firestore sync
- **Update**: Edit existing tenant
- **Delete**: Confirmation dialog before deletion

### Form Validation
- Required fields
- Phone format: +33XXXXXXXXX or 0XXXXXXXXX
- Rent amount: Positive number
- URL validation for PDF links
- Date picker for payment dates

## 🛠️ Technologies

- **Angular 20**: Latest framework features
- **Firebase**: Authentication & Firestore
- **Angular Material**: UI components
- **TypeScript**: Type safety
- **SCSS**: Styling
- **RxJS**: Reactive programming
- **Angular Signals**: State management

## 📦 Build

```bash
npm run build
```

Build artifacts will be stored in the `dist/` directory.

## 🧪 Testing

```bash
npm run test:ci
```

## 🚢 Deployment

### Firebase Hosting

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Build and deploy:
   ```bash
   npm run build:prod
   firebase deploy
   ```

## 📝 Best Practices Implemented

- ✅ Separation of concerns (services, components, modules)
- ✅ Reactive state management with Signals
- ✅ Strong typing throughout
- ✅ Error handling and loading states
- ✅ Lazy loading for feature modules
- ✅ TrackBy functions for performance
- ✅ Clean, semantic HTML
- ✅ Consistent naming conventions
- ✅ Modular SCSS architecture
- ✅ Responsive design patterns
- ✅ Per-user Firestore rules and hosting configuration checked into the repo

## 🎓 Learning Resources

- [Angular Documentation](https://angular.dev)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Angular Material](https://material.angular.io)
- [RxJS Documentation](https://rxjs.dev)

## 📄 License

This project is for educational purposes.

## 👨‍💻 Author

Built for production deployment on Firebase.
