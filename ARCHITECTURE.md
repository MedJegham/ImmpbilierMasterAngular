# Application Architecture

## Overview

This application follows a modular, feature-based architecture focused on separation of concerns, scalability, and maintainability.

> Note: this document predates the latest Firebase hardening work. The current source of truth for deployment and security is the codebase plus `README.md`, `firebase.json`, and `firestore.rules`.

## Core Principles

### 1. Separation of Concerns
- **Presentation Layer**: Components handle UI rendering only
- **Business Logic Layer**: Services manage data operations and state
- **Data Layer**: Firebase Firestore for persistence

### 2. Modular Design
- Features are isolated in their own modules
- Lazy loading for optimal performance
- Shared code is centralized in the shared module

### 3. Reactive State Management
- Angular Signals for reactive state
- Minimal use of Observables in components
- Services expose signals for component consumption

## Directory Structure

```
src/app/
│
├── core/                           # Singleton services and app-wide utilities
│   ├── services/
│   │   └── auth.service.ts        # Authentication logic
│   ├── guards/
│   │   └── auth.guard.ts          # Route protection
│   └── core.module.ts             # Core module (imported once)
│
├── features/                       # Feature modules
│   │
│   ├── auth/                      # Authentication feature
│   │   ├── pages/
│   │   │   ├── login/            # Login page
│   │   │   │   ├── login.component.ts
│   │   │   │   ├── login.component.html
│   │   │   │   └── login.component.scss
│   │   │   └── register/         # Registration page
│   │   │       ├── register.component.ts
│   │   │       ├── register.component.html
│   │   │       └── register.component.scss
│   │   └── auth.module.ts        # Auth feature module
│   │
│   └── locataires/                # Tenant management feature
│       ├── components/            # Feature-specific components
│       │   ├── locataire-list/   # List display component
│       │   ├── locataire-card/   # Individual card component
│       │   └── locataire-form/   # Form component
│       ├── pages/
│       │   └── dashboard/        # Main dashboard page
│       ├── services/
│       │   └── locataire.service.ts  # Tenant data service
│       └── locataires.module.ts  # Locataires feature module
│
├── shared/                        # Shared components and utilities
│   ├── components/
│   │   ├── confirm-dialog/       # Reusable confirmation dialog
│   │   └── form-dialog/          # Reusable form dialog wrapper
│   └── shared.module.ts          # Shared module
│
├── models/                        # TypeScript interfaces
│   └── locataire.model.ts        # Tenant data model
│
├── app-routing-module.ts         # Root routing configuration
├── app-module.ts                 # Root module
├── app.ts                        # Root component
├── app.html                      # Root template
└── app.scss                      # Root styles
```

## Module Architecture

### Core Module
**Purpose**: Contains singleton services and app-wide functionality

**Rules**:
- Imported ONCE in AppModule
- Contains services that should have a single instance
- Throws error if imported more than once

**Contents**:
- Authentication service
- Route guards
- HTTP interceptors (if needed)

### Feature Modules
**Purpose**: Encapsulate specific features with their own components, services, and routing

**Benefits**:
- Lazy loading for better performance
- Clear feature boundaries
- Independent development and testing

**Structure**:
```
feature/
├── components/     # UI components
├── pages/          # Routable page components
├── services/       # Feature-specific services
└── feature.module.ts
```

### Shared Module
**Purpose**: Contains reusable components, directives, and pipes

**Rules**:
- Imported in feature modules that need shared functionality
- Does NOT contain services (use providedIn: 'root' instead)
- Exports everything it declares

## Data Flow

### Read Flow (Firestore → UI)
```
Firestore Database
    ↓
LocataireService (collectionData)
    ↓
Signal (locataires)
    ↓
Component (computed/effect)
    ↓
Template (UI)
```

### Write Flow (UI → Firestore)
```
User Action (button click)
    ↓
Component (event handler)
    ↓
Service Method (addLocataire/updateLocataire/deleteLocataire)
    ↓
Firestore Database
    ↓
Real-time Update (automatic via collectionData)
    ↓
Signal Update
    ↓
UI Re-render
```

## State Management Strategy

### Angular Signals
We use Angular Signals for reactive state management:

```typescript
// Service
export class LocataireService {
  locataires = signal<Locataire[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
}

// Component
export class DashboardComponent {
  locataires = this.locataireService.locataires;
  
  // Computed values
  totalLocataires = computed(() => this.locataires().length);
  totalRevenu = computed(() => 
    this.locataires().reduce((sum, l) => sum + l.loyer, 0)
  );
}
```

**Benefits**:
- Automatic change detection
- Better performance than Observables for simple state
- Cleaner syntax
- Built-in memoization with computed()

## Service Layer Design

### LocataireService
**Responsibilities**:
- Firestore CRUD operations
- Real-time data synchronization
- State management via Signals
- Error handling

**Key Methods**:
```typescript
addLocataire(formData: LocataireFormData): Promise<void>
updateLocataire(id: string, formData: LocataireFormData): Promise<void>
deleteLocataire(id: string): Promise<void>
getLocataireById(id: string): Locataire | undefined
```

**State Exposed**:
```typescript
locataires: Signal<Locataire[]>
loading: Signal<boolean>
error: Signal<string | null>
```

### AuthService
**Responsibilities**:
- User authentication
- Session management
- User state tracking

**Key Methods**:
```typescript
login(email: string, password: string): Observable<any>
register(email: string, password: string): Observable<any>
logout(): Observable<void>
isAuthenticated(): boolean
```

## Component Architecture

### Smart vs Presentational Components

#### Smart Components (Container)
- Located in `pages/` directories
- Manage state and business logic
- Interact with services
- Handle routing

**Example**: `DashboardComponent`
```typescript
@Component({...})
export class DashboardComponent {
  constructor(
    private locataireService: LocataireService,
    private dialog: MatDialog
  ) {}
  
  onAddNew() { /* business logic */ }
  onEdit(locataire: Locataire) { /* business logic */ }
  onDelete(id: string) { /* business logic */ }
}
```

#### Presentational Components (Dumb)
- Located in `components/` directories
- Receive data via @Input()
- Emit events via @Output()
- No service dependencies
- Reusable and testable

**Example**: `LocataireCardComponent`
```typescript
@Component({...})
export class LocataireCardComponent {
  @Input() locataire!: Locataire;
  @Output() edit = new EventEmitter<Locataire>();
  @Output() delete = new EventEmitter<string>();
  
  onEdit() { this.edit.emit(this.locataire); }
  onDelete() { this.delete.emit(this.locataire.id); }
}
```

## Routing Strategy

### Lazy Loading
Feature modules are lazy loaded for optimal performance:

```typescript
const routes: Routes = [
  {
    path: 'dashboard',
    loadChildren: () => import('./features/locataires/locataires.module')
      .then(m => m.LocatairesModule),
    canActivate: [authGuard]
  }
];
```

### Route Guards
- `authGuard`: Protects routes requiring authentication
- Functional guard using inject() for modern Angular

## Form Management

### Reactive Forms
All forms use Angular Reactive Forms for:
- Strong typing
- Validation
- Dynamic form controls
- Better testability

### Validation Strategy
```typescript
this.form = this.fb.group({
  nom: ['', [Validators.required, Validators.minLength(2)]],
  loyer: ['', [Validators.required, Validators.min(0)]],
  telephone: ['', [Validators.required, Validators.pattern(/^(\+33|0)[1-9](\d{2}){4}$/)]]
});
```

### Error Handling
Centralized error message generation:
```typescript
getErrorMessage(fieldName: string): string {
  const control = this.form.get(fieldName);
  if (control?.errors?.['required']) return 'Ce champ est requis';
  if (control?.errors?.['pattern']) return 'Format invalide';
  // ...
}
```

## Firebase Integration

### Firestore Service Pattern
```typescript
// Real-time collection subscription
const q = query(this.locatairesCollection, orderBy('createdAt', 'desc'));
collectionData(q, { idField: 'id' }).subscribe(data => {
  this.locataires.set(data as Locataire[]);
});
```

### Timestamp Handling
```typescript
// Write
datePaiement: Timestamp.fromDate(formData.datePaiement)

// Read
formatDate(date: Timestamp | Date): string {
  if (date instanceof Timestamp) {
    return date.toDate().toLocaleDateString('fr-FR');
  }
  return date.toLocaleDateString('fr-FR');
}
```

## Performance Optimizations

### 1. TrackBy Functions
```typescript
trackByLocataireId(index: number, locataire: Locataire): string {
  return locataire.id || index.toString();
}
```

### 2. Lazy Loading
- Feature modules loaded on demand
- Reduces initial bundle size

### 3. OnPush Change Detection
- Could be added for further optimization
- Currently using zoneless change detection

### 4. Computed Signals
- Automatic memoization
- Only recalculates when dependencies change

## Error Handling Strategy

### Service Level
```typescript
try {
  await addDoc(this.locatairesCollection, locataire);
} catch (err) {
  console.error('Error adding locataire:', err);
  this.error.set('Erreur lors de l\'ajout du locataire');
  throw err;
}
```

### Component Level
```typescript
try {
  await this.locataireService.addLocataire(formData);
  this.showSuccess('Locataire ajouté avec succès');
} catch (error) {
  this.showError('Une erreur est survenue');
}
```

### User Feedback
- Success: Green snackbar notification
- Error: Red snackbar notification
- Loading: Spinner indicators

## Testing Strategy

### Unit Tests
- Services: Test business logic in isolation
- Components: Test component behavior
- Guards: Test route protection logic

### Integration Tests
- Test component + service interaction
- Test form validation flows
- Test Firebase integration (with emulators)

### E2E Tests
- Test complete user workflows
- Test authentication flow
- Test CRUD operations

## Security Considerations

### Authentication
- Firebase Authentication for user management
- Route guards prevent unauthorized access
- Auth state tracked via service

### Firestore Rules
```javascript
match /locataires/{locataireId} {
  allow read, write: if request.auth != null;
}
```

### Input Validation
- Client-side validation in forms
- Server-side validation via Firestore rules
- XSS prevention via Angular sanitization

## Scalability Considerations

### Current Architecture Supports:
- Adding new features as modules
- Multiple user roles (future)
- Additional entities (properties, payments, etc.)
- Internationalization (i18n)
- Multi-tenancy (future)

### Future Enhancements:
- State management library (NgRx/Akita) if complexity grows
- Backend API layer for complex business logic
- Caching strategies for offline support
- Advanced search and filtering
- Real-time notifications

## Code Style Guidelines

### Naming Conventions
- Components: PascalCase + Component suffix
- Services: PascalCase + Service suffix
- Interfaces: PascalCase
- Variables: camelCase
- Constants: UPPER_SNAKE_CASE

### File Organization
- One component per file
- Co-locate templates and styles
- Group related files in directories

### TypeScript
- Strict mode enabled
- Explicit return types
- No `any` types
- Interface over type when possible

## Conclusion

This architecture provides:
- ✅ Clear separation of concerns
- ✅ Scalable and maintainable codebase
- ✅ Optimal performance
- ✅ Type safety
- ✅ Testability
- ✅ Developer experience

The modular design allows the application to grow while maintaining code quality and developer productivity.
