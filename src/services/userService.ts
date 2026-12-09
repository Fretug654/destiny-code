'use client';

import { DualChartResult } from '@/utils/destinyCalculator';

export interface UserProfile {
  id: string;
  email?: string;
  name?: string;
  birthData?: {
    solarDate: string;
    birthHour?: number;
  };
  lastCalculation?: DualChartResult;
  isPremium: boolean;
  premiumExpiresAt?: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface UserState {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
}

const STORAGE_KEY = 'destiny_code_user';
const GUEST_KEY = 'destiny_code_guest';

/**
 * Mock User Service - Abstracted for future Supabase/Prisma integration
 * All operations are async to match real backend API signatures
 */

// Generate anonymous user ID
function generateAnonId(): string {
  return `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Get or create guest user
function getOrCreateGuest(): UserProfile {
  if (typeof window === 'undefined') {
    return {
      id: generateAnonId(),
      isPremium: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  let guest = localStorage.getItem(GUEST_KEY);
  if (guest) {
    return JSON.parse(guest);
  }

  const newGuest: UserProfile = {
    id: generateAnonId(),
    isPremium: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(GUEST_KEY, JSON.stringify(newGuest));
  return newGuest;
}

// Get current user (guest or authenticated)
export async function getCurrentUser(): Promise<UserProfile> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 50));

  if (typeof window === 'undefined') {
    return getOrCreateGuest();
  }

  // Check for authenticated user
  const userData = localStorage.getItem(STORAGE_KEY);
  if (userData) {
    const user = JSON.parse(userData);
    // Check premium expiry
    if (user.premiumExpiresAt && new Date(user.premiumExpiresAt) < new Date()) {
      user.isPremium = false;
      user.premiumExpiresAt = undefined;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    }
    return user;
  }

  // Return guest
  return getOrCreateGuest();
}

// Save user profile
export async function saveUserProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
  await new Promise(resolve => setTimeout(resolve, 100));

  if (typeof window === 'undefined') {
    throw new Error('Window not available');
  }

  const currentUser = await getCurrentUser();
  const updated: UserProfile = {
    ...currentUser,
    ...profile,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

// Update last calculation result
export async function saveCalculationResult(result: DualChartResult): Promise<UserProfile> {
  return saveUserProfile({ lastCalculation: result });
}

// Check if user has premium access
export async function hasPremiumAccess(): Promise<boolean> {
  const user = await getCurrentUser();
  return user.isPremium;
}

// Upgrade to premium (mock - will be replaced by payment service)
export async function upgradeToPremium(durationDays: number = 365): Promise<UserProfile> {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate payment processing

  const user = await getCurrentUser();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + durationDays);

  return saveUserProfile({
    isPremium: true,
    premiumExpiresAt: expiresAt.toISOString(),
  });
}

// Downgrade from premium (for testing)
export async function downgradeFromPremium(): Promise<UserProfile> {
  return saveUserProfile({
    isPremium: false,
    premiumExpiresAt: undefined,
  });
}

// Clear all user data (for testing/logout)
export async function clearUserData(): Promise<void> {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(GUEST_KEY);
  }
}

// Mock auth state listener (for future NextAuth integration)
export function onAuthStateChange(callback: (user: UserProfile | null) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  // Initial call
  getCurrentUser().then(callback);

  // Listen for storage changes (cross-tab sync)
  const handler = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === GUEST_KEY) {
      getCurrentUser().then(callback);
    }
  };

  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

// Type guard for premium features
export function requirePremium(user: UserProfile): asserts user is UserProfile & { isPremium: true } {
  if (!user.isPremium) {
    throw new Error('PREMIUM_REQUIRED');
  }
}