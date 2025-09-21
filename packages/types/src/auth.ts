export interface AuthUser {
  uid: string;
  email?: string;
  displayName?: string;
  photoURL?: string;
  phoneNumber?: string;
  emailVerified: boolean;
}

export interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  error?: string | null;
}

export interface SignUpData {
  email: string;
  password: string;
  displayName: string;
  phone?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface PhoneAuthData {
  phoneNumber: string;
  verificationCode?: string;
}

export interface UpdateProfileData {
  displayName?: string;
  photoURL?: string;
  phone?: string;
  location?: {
    city: string;
    country: string;
  };
}

export interface OnboardingData {
  language: string;
  currency: 'BAM' | 'EUR' | 'USD';
  allowNotifications: boolean;
  allowLocation: boolean;
}