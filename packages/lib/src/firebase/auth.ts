import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  updateProfile,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  ConfirmationResult,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';
import type { SignUpData, SignInData, PhoneAuthData, AuthUser, UpdateProfileData } from '@kupi-auto/types';

export class AuthService {
  private recaptchaVerifier: RecaptchaVerifier | null = null;

  async signUp(data: SignUpData): Promise<AuthUser> {
    try {
      const { user } = await createUserWithEmailAndPassword(auth, data.email, data.password);

      // Update profile with display name
      await updateProfile(user, {
        displayName: data.displayName,
      });

      // Create user document in Firestore
      await this.createUserDocument(user, {
        displayName: data.displayName,
        phone: data.phone,
      });

      return this.formatAuthUser(user);
    } catch (error) {
      throw this.formatAuthError(error);
    }
  }

  async signIn(data: SignInData): Promise<AuthUser> {
    try {
      const { user } = await signInWithEmailAndPassword(auth, data.email, data.password);
      return this.formatAuthUser(user);
    } catch (error) {
      throw this.formatAuthError(error);
    }
  }

  async signInWithGoogle(): Promise<AuthUser> {
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');

      const { user } = await signInWithPopup(auth, provider);

      // Create or update user document
      await this.createUserDocument(user);

      return this.formatAuthUser(user);
    } catch (error) {
      throw this.formatAuthError(error);
    }
  }

  async signInWithApple(): Promise<AuthUser> {
    try {
      const provider = new OAuthProvider('apple.com');
      provider.addScope('email');
      provider.addScope('name');

      const { user } = await signInWithPopup(auth, provider);

      // Create or update user document
      await this.createUserDocument(user);

      return this.formatAuthUser(user);
    } catch (error) {
      throw this.formatAuthError(error);
    }
  }

  async initiatePhoneAuth(phoneNumber: string): Promise<ConfirmationResult> {
    try {
      if (!this.recaptchaVerifier) {
        this.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
          callback: () => {
            // reCAPTCHA solved, allow signInWithPhoneNumber
          },
        });
      }

      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, this.recaptchaVerifier);
      return confirmationResult;
    } catch (error) {
      throw this.formatAuthError(error);
    }
  }

  async confirmPhoneAuth(confirmationResult: ConfirmationResult, verificationCode: string): Promise<AuthUser> {
    try {
      const { user } = await confirmationResult.confirm(verificationCode);

      // Create or update user document
      await this.createUserDocument(user);

      return this.formatAuthUser(user);
    } catch (error) {
      throw this.formatAuthError(error);
    }
  }

  async updateUserProfile(data: UpdateProfileData): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('No authenticated user');

      // Update Firebase Auth profile
      const profileUpdate: any = {};
      if (data.displayName) profileUpdate.displayName = data.displayName;
      if (data.photoURL) profileUpdate.photoURL = data.photoURL;

      if (Object.keys(profileUpdate).length > 0) {
        await updateProfile(user, profileUpdate);
      }

      // Update Firestore document
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        ...data,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    } catch (error) {
      throw this.formatAuthError(error);
    }
  }

  async signOut(): Promise<void> {
    try {
      await firebaseSignOut(auth);
      // Clean up recaptcha verifier
      if (this.recaptchaVerifier) {
        this.recaptchaVerifier.clear();
        this.recaptchaVerifier = null;
      }
    } catch (error) {
      throw this.formatAuthError(error);
    }
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    return onAuthStateChanged(auth, (user) => {
      callback(user ? this.formatAuthUser(user) : null);
    });
  }

  getCurrentUser(): AuthUser | null {
    const user = auth.currentUser;
    return user ? this.formatAuthUser(user) : null;
  }

  private async createUserDocument(user: User, additionalData?: Partial<any>): Promise<void> {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      const userData = {
        displayName: user.displayName || '',
        email: user.email || '',
        phone: user.phoneNumber || '',
        photoURL: user.photoURL || '',
        role: 'user',
        location: {
          city: '',
          country: 'Bosnia and Herzegovina',
        },
        verified: {
          email: user.emailVerified,
          phone: !!user.phoneNumber,
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...additionalData,
      };

      await setDoc(userRef, userData);
    }
  }

  private formatAuthUser(user: User): AuthUser {
    return {
      uid: user.uid,
      email: user.email || undefined,
      displayName: user.displayName || undefined,
      photoURL: user.photoURL || undefined,
      phoneNumber: user.phoneNumber || undefined,
      emailVerified: user.emailVerified,
    };
  }

  private formatAuthError(error: any): Error {
    console.error('Auth error:', error);

    const errorMessages: Record<string, string> = {
      'auth/user-not-found': 'No user found with this email address.',
      'auth/wrong-password': 'Incorrect password.',
      'auth/email-already-in-use': 'An account with this email already exists.',
      'auth/weak-password': 'Password should be at least 6 characters.',
      'auth/invalid-email': 'Invalid email address.',
      'auth/too-many-requests': 'Too many failed login attempts. Please try again later.',
      'auth/network-request-failed': 'Network error. Please check your connection.',
      'auth/popup-closed-by-user': 'Sign-in popup was closed.',
      'auth/cancelled-popup-request': 'Sign-in was cancelled.',
      'auth/invalid-verification-code': 'Invalid verification code.',
      'auth/invalid-phone-number': 'Invalid phone number format.',
      'auth/missing-phone-number': 'Phone number is required.',
    };

    const message = errorMessages[error.code] || error.message || 'An unexpected error occurred.';
    return new Error(message);
  }
}

export const authService = new AuthService();