import { NextRequest, NextResponse } from "next/server";
import { initializePayment } from "@/lib/payment/paystack";
import { createTransaction } from "@/lib/db/queries";

/**
 * POST /api/payments/initialize
 * Initialize Paystack payment for subscriptions, assignments, or ads
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, amount, type, userId, metadata } = body;

    if (!email || !amount || !type || !userId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Amount must be > 50 kobo (₦0.50)
    if (amount < 0.5) {
      return NextResponse.json(
        { error: "Amount must be at least ₦0.50" },
        { status: 400 }
      );
    }

    // Create transaction record
    const transactionRef = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const transaction = await createTransaction(
      userId,
      amount,
      type,
      transactionRef
    );

    // Initialize Paystack payment
    const paystackResult = await initializePayment({
      email,
      amount: Math.round(amount * 100), // Convert ₦ to kobo
      reference: transactionRef,
      metadata: {
        transactionId: transaction.id,
        type,
        ...metadata,
      },
    });

    if (!paystackResult.success) {
      throw new Error(paystackResult.error);
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          transactionId: transaction.id,
          ...paystackResult.data,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Payment initialization error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Payment initialization failed",
      },
      { status: 500 }
    );
  }
}
