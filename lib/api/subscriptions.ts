import api from "./api";

interface Pricing {
  id: string;
  interval: "monthly" | "yearly";
  price: number;
  currency: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  features: Record<string, string>;
  custom_pricing?: boolean;
  pricing_tiers: Pricing[];
}

export interface UserSubscription {
  id: string;
  plan: SubscriptionPlan | null;
  price: Pricing | null;
  status:
    | "active"
    | "canceled"
    | "past_due"
    | "trialing"
    | "unpaid"
    | "incomplete"
    | "incomplete_expired";
  start_date: string | null;
  end_date: string | null;
  trial_end: string | null;
  canceled_at: string | null;
  is_active: boolean; // Indicates if the current user has an active subscription
}

export interface CheckoutSession {
  checkout_url: string;
  session_id: string;
}

export interface CheckoutSessionStatus {
  session_id: string;
  status: string;
  customer_email: string | null;
  amount_total: number | null;
  currency: string | null;
  subscription: UserSubscription | null;
  payment_status: string;
}

/*
 * Fetch the current user's subscription details
 */
export const getCurrentSubscription = async (): Promise<UserSubscription | null> => {
  try {
    const response = await api.get("/subscriptions/my-subscription/");
    if (response.data) {
      return response.data as UserSubscription;
    }
    return null; // No subscription found
  } catch (error) {
    console.log("Error fetching current subscription:", error);
    throw error;
  }
};

/*
 * Fetch the current user's subscription details
 */
export const getSubscriptionPlans = async (): Promise<SubscriptionPlan[]> => {
  try {
    const response = await api.get("/subscriptions/plans/");
    return response.data;
  } catch (error) {
    console.log("Error fetching subscription plans:", error);
    throw error;
  }
};

/*
 * Create a checkout session for a subscription plan
 */
export const createCheckoutSession = async (
  price_id: string
): Promise<CheckoutSession> => {
  try {
    const response = await api.post("/subscriptions/create-checkout-session/", {
      price_id: price_id,
    });
    return response.data;
  } catch (error) {
    console.log("Error creating checkout session:", error);
    throw error;
  }
};

/*
 * Cancel the user's current subscription
 */
export const cancelSubscription = async (): Promise<void> => {
  try {
    await api.post("/subscriptions/cancel/");
  } catch (error) {
    console.log("Error canceling subscription:", error);
    throw error;
  }
};

/*
 * Verify a checkout session status
 */
export const verifyCheckoutSession = async (
  sessionId: string
): Promise<CheckoutSessionStatus> => {
  try {
    const response = await api.get("/subscriptions/verify-session/", {
      params: { session_id: sessionId },
    });
    return response.data;
  } catch (error) {
    console.log("Error verifying checkout session:", error);
    throw error;
  }
};
