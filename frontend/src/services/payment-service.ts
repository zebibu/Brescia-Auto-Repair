import { isDemoMode } from "@/src/lib/env";
import { supabase } from "@/src/lib/supabase";
import { garageService } from "@/src/services/garage-service";

export interface PaymentSheetPayload {
  mode: "demo" | "live";
  clientSecret?: string;
  customerId?: string;
  ephemeralKeySecret?: string;
}

export const paymentService = {
  async createPaymentSheet(jobCardId: string): Promise<PaymentSheetPayload> {
    if (isDemoMode || !supabase) {
      return { mode: "demo" };
    }

    const { data, error } =
      await supabase.functions.invoke<PaymentSheetPayload>(
        "create-payment-intent",
        {
          body: { jobCardId },
        },
      );

    if (error || !data?.clientSecret) {
      throw new Error(error?.message ?? "Unable to start checkout.");
    }

    return { ...data, mode: "live" };
  },

  async settleJob(jobCardId: string) {
    await garageService.markJobPaid(jobCardId);
  },
};
