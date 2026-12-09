'use client';

import { UserProfile } from './userService';

export interface PaymentPlan {
  id: string;
  name: string;
  description: string;
  price: number; // in cents (TWD)
  currency: string;
  durationDays: number;
  features: string[];
  popular?: boolean;
}

export interface PaymentIntent {
  id: string;
  clientSecret: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed' | 'cancelled';
  metadata?: Record<string, string>;
}

export interface PaymentResult {
  success: boolean;
  paymentIntentId?: string;
  error?: string;
  userProfile?: UserProfile;
}

/**
 * Available subscription plans
 */
export const PAYMENT_PLANS: PaymentPlan[] = [
  {
    id: 'monthly',
    name: '月度會員',
    description: '適合想體驗完整功能的探索者',
    price: 29900, // NT$299
    currency: 'TWD',
    durationDays: 30,
    features: [
      '農曆隱藏天命深度報告',
      '雙曆能量衝突化解建議',
      '雙流年交會精準運勢（含逐月曆）',
      '歷年流年回顧與預測',
      '專屬能量調頻音頻',
      '優先客服支援',
    ],
  },
  {
    id: 'yearly',
    name: '年度會員',
    description: '最划算，適合深度自我探索者',
    price: 299000, // NT$2,990 (save 2 months)
    currency: 'TWD',
    durationDays: 365,
    popular: true,
    features: [
      '所有月度會員功能',
      '年度專屬命理年報（PDF）',
      '生日能量儀式指南',
      '專屬社群存取權',
      '每月線上命理直播問答',
      '優先獲得新功能體驗',
    ],
  },
  {
    id: 'lifetime',
    name: '終身會員',
    description: '一次付費，終身受用',
    price: 888000, // NT$8,880
    currency: 'TWD',
    durationDays: 365 * 99, // effectively lifetime
    features: [
      '所有年度會員功能',
      '終身免費更新',
      '專屬命理師一對一諮詢（年1次）',
      '家族命理圖譜（最多5人）',
      '傳承模式：可指定繼承人',
    ],
  },
];

/**
 * Mock Payment Service - Abstracted for future Stripe/ECPay integration
 * All operations are async to match real payment gateway signatures
 */

// Simulate network conditions
const NETWORK_DELAY_MS = 800;
const FAILURE_RATE = 0.05; // 5% simulated failure rate for testing

function simulateNetwork(): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < FAILURE_RATE) {
        reject(new Error('網路連線不穩定，請稍後再試'));
      } else {
        resolve();
      }
    }, NETWORK_DELAY_MS + Math.random() * 400);
  });
}

// Generate mock payment intent ID
function generatePaymentIntentId(): string {
  return `pi_mock_${Date.now()}_${Math.random().toString(36).substr(2, 12)}`;
}

/**
 * Create a payment intent for the selected plan
 * In production: calls Stripe API / ECPay API
 */
export async function createPaymentIntent(
  planId: string,
  userId: string
): Promise<PaymentIntent> {
  await simulateNetwork();

  const plan = PAYMENT_PLANS.find(p => p.id === planId);
  if (!plan) {
    throw new Error('方案不存在');
  }

  // In production, this would call the payment provider's API
  // const paymentIntent = await stripe.paymentIntents.create({...});

  return {
    id: generatePaymentIntentId(),
    clientSecret: `${generatePaymentIntentId()}_secret_${Math.random().toString(36).substr(2, 16)}`,
    amount: plan.price,
    currency: plan.currency,
    status: 'pending',
    metadata: {
      planId,
      userId,
      product: 'destiny_code_premium',
    },
  };
}

/**
 * Confirm payment with payment method
 * In production: calls Stripe confirmPayment / ECPay callback handler
 */
export async function confirmPayment(
  paymentIntentId: string,
  paymentMethodId?: string
): Promise<PaymentResult> {
  await simulateNetwork();

  // Mock: randomly succeed or fail for testing
  const success = Math.random() > 0.1; // 90% success rate

  if (!success) {
    return {
      success: false,
      paymentIntentId,
      error: '付款失敗：卡片被拒絕或餘額不足',
    };
  }

  // In production, verify with payment provider
  // const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
  // if (paymentIntent.status === 'succeeded') { ... }

  return {
    success: true,
    paymentIntentId,
    userProfile: undefined, // Will be updated by userService after webhook
  };
}

/**
 * Process successful payment and upgrade user
 * In production: called from webhook handler after payment confirmation
 */
export async function processSuccessfulPayment(
  userId: string,
  planId: string,
  paymentIntentId: string
): Promise<UserProfile> {
  await simulateNetwork();

  const plan = PAYMENT_PLANS.find(p => p.id === planId);
  if (!plan) {
    throw new Error('方案不存在');
  }

  // In production: update database, send confirmation email, etc.
  // await db.user.update({ where: { id: userId }, data: { ... } });

  // Return mock upgraded profile
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + plan.durationDays);

  return {
    id: userId,
    isPremium: true,
    premiumExpiresAt: expiresAt.toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Handle subscription cancellation
 * In production: calls Stripe cancelSubscription / ECPay refund API
 */
export async function cancelSubscription(userId: string): Promise<{ success: boolean; error?: string }> {
  await simulateNetwork();

  // In production: cancel at period end, handle proration
  return { success: true };
}

/**
 * Get payment history for user
 * In production: queries database for payment records
 */
export async function getPaymentHistory(userId: string): Promise<Array<{
  id: string;
  planId: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
}>> {
  await simulateNetwork();

  // Mock empty history for new users
  return [];
}

/**
 * Format price for display
 */
export function formatPrice(price: number, currency: string = 'TWD'): string {
  if (currency === 'TWD') {
    return `NT$${(price / 100).toLocaleString()}`;
  }
  return `${currency} ${(price / 100).toFixed(2)}`;
}

/**
 * Calculate savings for yearly vs monthly
 */
export function calculateYearlySavings(): { monthlyTotal: number; yearlyPrice: number; savings: number; savingsPercent: number } {
  const monthly = PAYMENT_PLANS.find(p => p.id === 'monthly')!;
  const yearly = PAYMENT_PLANS.find(p => p.id === 'yearly')!;

  const monthlyTotal = monthly.price * 12;
  const savings = monthlyTotal - yearly.price;
  const savingsPercent = Math.round((savings / monthlyTotal) * 100);

  return {
    monthlyTotal,
    yearlyPrice: yearly.price,
    savings,
    savingsPercent,
  };
}

/**
 * Mock function to simulate successful payment for testing (bypasses payment gateway)
 * ONLY for development/testing - remove in production
 */
export async function mockSuccessfulPaymentForTesting(
  planId: string = 'yearly'
): Promise<PaymentResult> {
  await new Promise(resolve => setTimeout(resolve, 500));

  const plan = PAYMENT_PLANS.find(p => p.id === planId);
  if (!plan) throw new Error('Plan not found');

  const paymentIntentId = generatePaymentIntentId();

  return {
    success: true,
    paymentIntentId,
  };
}