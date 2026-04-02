import axios from "axios";

/**
 * Paystack Payment Integration for Nigeria
 * Documentation: https://paystack.com/docs/payments/
 */

const PAYSTACK_BASE_URL = "https://api.paystack.co";
const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;

export interface InitializePaymentParams {
  email: string;
  amount: number; // Amount in kobo (₦)
  reference?: string;
  metadata?: Record<string, any>;
}

export interface VerifyPaymentParams {
  reference: string;
}

/**
 * Initialize a payment with Paystack
 * Returns authorization URL for user to complete payment
 */
export async function initializePayment(params: InitializePaymentParams) {
  try {
    const response = await axios.post(
      `${PAYSTACK_BASE_URL}/transaction/initialize`,
      {
        email: params.email,
        amount: params.amount, // Must be in kobo (₦amount * 100)
        reference: params.reference,
        metadata: params.metadata,
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.status) {
      return {
        success: true,
        data: {
          accessCode: response.data.data.access_code,
          authorizationUrl: response.data.data.authorization_url,
          reference: response.data.data.reference,
        },
      };
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Payment initialization failed",
    };
  }
}

/**
 * Verify a payment after user completes Paystack
 * Use webhook for real-time verification
 */
export async function verifyPayment(reference: string) {
  try {
    const response = await axios.get(
      `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
        },
      }
    );

    if (response.data.status && response.data.data.status === "success") {
      return {
        success: true,
        data: {
          amount: response.data.data.amount / 100, // Convert kobo to ₦
          reference: response.data.data.reference,
          customer_code: response.data.data.customer.customer_code,
          authorization: response.data.data.authorization,
        },
      };
    } else {
      throw new Error("Payment verification failed");
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Verification failed",
    };
  }
}

/**
 * Create a subscription plan on Paystack
 */
export async function createSubscriptionPlan(
  name: string,
  amountInNaira: number,
  interval: "monthly" | "quarterly" | "biannually" | "annually"
) {
  try {
    const response = await axios.post(
      `${PAYSTACK_BASE_URL}/plan`,
      {
        name,
        amount: amountInNaira * 100, // Convert ₦ to kobo
        interval,
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
          "Content-Type": "application/json",
        },
      }
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Plan creation failed",
    };
  }
}

/**
 * Get customer authorization for recurring charges
 */
export async function createCustomer(
  email: string,
  firstName: string,
  lastName: string
) {
  try {
    const response = await axios.post(
      `${PAYSTACK_BASE_URL}/customer`,
      {
        email,
        first_name: firstName,
        last_name: lastName,
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
          "Content-Type": "application/json",
        },
      }
    );

    return {
      success: true,
      data: response.data.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Customer creation failed",
    };
  }
}

/**
 * Handle Paystack webhook for payment events
 */
export function verifyPaystackWebhook(
  signature: string,
  body: string
): boolean {
  const hash = require("crypto")
    .createHmac("sha512", PAYSTACK_SECRET)
    .update(body)
    .digest("hex");

  return hash === signature;
}
