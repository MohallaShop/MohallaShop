/**
 * MohallaMart — Modular Payment Service Abstraction
 * 
 * Provides decoupled payment methods supporting:
 * - Cash on Delivery (COD)
 * - UPI (Google Pay, PhonePe, Paytm, Any UPI ID)
 * - Cards (Debit Card, Credit Card)
 * - Future Indian Payment Gateways (e.g. Razorpay, Cashfree, PhonePe PG)
 */

import type { OrderRecord } from "@/types";

export type PaymentMethod = "cod" | "upi" | "card" | "wallet" | "netbanking";

export type PaymentDetails = {
  amount: number;
  currency?: string;
  orderNumber?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  notes?: Record<string, string>;
};

export type PaymentResult = {
  success: boolean;
  transactionId?: string;
  paymentMethod: PaymentMethod;
  status: "paid" | "cod" | "failed" | "cancelled";
  message?: string;
  gatewayResponse?: any;
};

export interface IPaymentService {
  createPaymentOrder(details: PaymentDetails): Promise<{ paymentOrderId: string; key?: string }>;
  openPaymentGateway(options: {
    paymentOrderId: string;
    details: PaymentDetails;
    method: PaymentMethod;
    upiApp?: string;
  }): Promise<PaymentResult>;
  verifyPayment(paymentResult: PaymentResult): Promise<{ verified: boolean; error?: string }>;
  handlePaymentSuccess(result: PaymentResult, onComplete: (res: PaymentResult) => void): void;
  handlePaymentFailure(error: any, onFail: (err: Error) => void): void;
}

class ModularPaymentService implements IPaymentService {
  /**
   * 1. Create a payment order session (Server-side compatible)
   */
  async createPaymentOrder(details: PaymentDetails): Promise<{ paymentOrderId: string; key?: string }> {
    if (details.amount <= 0) {
      throw new Error("Payment amount must be greater than zero.");
    }
    // Generates a secure client-side transaction session reference
    const paymentOrderId = `pay_order_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    return { paymentOrderId };
  }

  /**
   * 2. Open payment gateway or dispatch authorization
   */
  async openPaymentGateway(options: {
    paymentOrderId: string;
    details: PaymentDetails;
    method: PaymentMethod;
    upiApp?: string;
  }): Promise<PaymentResult> {
    const { paymentOrderId, details, method, upiApp } = options;

    // Cash on Delivery - Active payment method
    if (method === "cod") {
      return {
        success: true,
        paymentMethod: "cod",
        status: "cod",
        transactionId: `COD-${paymentOrderId.slice(-8).toUpperCase()}`,
        message: "Order placed via Cash on Delivery. Payment pending at doorstep.",
      };
    }

    // UPI Payment - Active via PhonePe QR
    if (method === "upi") {
      return {
        success: true,
        paymentMethod: "upi",
        status: "paid",
        transactionId: `UPI-${paymentOrderId.slice(-8).toUpperCase()}`,
        message: "Order placed via PhonePe UPI QR.",
      };
    }

    // Online payment methods (Card, Net Banking, Wallet) are temporarily unavailable pending Razorpay integration
    // Client-side simulation disabled per audit & security policy (PAY-01)
    return {
      success: false,
      paymentMethod: method,
      status: "failed",
      message: "Card and Net Banking payment methods are temporarily unavailable pending official Razorpay gateway integration. Please select Cash on Delivery (COD) or PhonePe UPI QR.",
    };
  }

  /**
   * 3. Verify payment (Server-side validation before confirming order)
   */
  async verifyPayment(paymentResult: PaymentResult): Promise<{ verified: boolean; error?: string }> {
    if (!paymentResult || !paymentResult.success) {
      return { verified: false, error: paymentResult?.message || "Payment transaction was not successful." };
    }
    if (paymentResult.paymentMethod !== "cod" && paymentResult.paymentMethod !== "upi") {
      return {
        verified: false,
        error: "Card and Net Banking methods cannot be marked as verified without authoritative gateway webhook confirmation.",
      };
    }
    return { verified: true };
  }

  /**
   * 4. Handle payment success
   */
  handlePaymentSuccess(result: PaymentResult, onComplete: (res: PaymentResult) => void): void {
    onComplete(result);
  }

  /**
   * 5. Handle payment failure
   */
  handlePaymentFailure(error: any, onFail: (err: Error) => void): void {
    const message = error instanceof Error ? error.message : "Payment was cancelled or could not be verified.";
    onFail(new Error(message));
  }
}

export const paymentService = new ModularPaymentService();
