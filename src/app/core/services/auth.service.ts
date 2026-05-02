import { Injectable, signal } from '@angular/core';
import {
  Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  user,
  User,
  UserCredential
} from '@angular/fire/auth';
import { from, Observable } from 'rxjs';
import { FirebaseError } from 'firebase/app';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  currentUser = signal<User | null>(null);
  user$: Observable<User | null>;

  constructor(private auth: Auth) {
    this.user$ = user(this.auth);
    this.user$.subscribe(user => {
      this.currentUser.set(user);
    });
  }

  login(email: string, password: string): Observable<UserCredential> {
    return from(
      signInWithEmailAndPassword(this.auth, email, password)
    );
  }

  register(email: string, password: string): Observable<UserCredential> {
    return from(
      createUserWithEmailAndPassword(this.auth, email, password)
    );
  }

  logout(): Observable<void> {
    return from(signOut(this.auth));
  }

  isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }

  getAuthErrorMessage(error: unknown, context: 'login' | 'register'): string {
    if (!(error instanceof FirebaseError)) {
      return context === 'login'
        ? 'Connexion impossible pour le moment.'
        : 'Inscription impossible pour le moment.';
    }

    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'Cette adresse email est déjà utilisée.';
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Email ou mot de passe incorrect.';
      case 'auth/invalid-email':
        return 'Adresse email invalide.';
      case 'auth/weak-password':
        return 'Le mot de passe doit contenir au moins 6 caractères.';
      case 'auth/network-request-failed':
        return 'Connexion réseau indisponible. Vérifiez votre accès Internet.';
      case 'auth/too-many-requests':
        return 'Trop de tentatives. Réessayez dans quelques minutes.';
      default:
        return context === 'login'
          ? 'Connexion impossible pour le moment.'
          : 'Inscription impossible pour le moment.';
    }
  }
}
