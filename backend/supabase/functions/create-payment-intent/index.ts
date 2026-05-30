import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";
import Stripe from "https://esm.sh/stripe@16.10.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = request.headers.get("Authorization");

    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header." }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 401,
        },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
    const currency = Deno.env.get("STRIPE_CURRENCY") ?? "usd";

    if (!supabaseUrl || !serviceRoleKey || !stripeSecretKey) {
      throw new Error("Missing backend secrets.");
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
    });

    const stripe = new Stripe(stripeSecretKey, { apiVersion: "2024-06-20" });
    const { jobCardId } = await request.json();

    if (!jobCardId) {
      throw new Error("jobCardId is required.");
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error(userError?.message ?? "User not found.");
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id,email,full_name,role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      throw new Error(profileError?.message ?? "Profile not found.");
    }

    const { data: jobCard, error: jobError } = await supabase
      .from("job_cards")
      .select("id,status,total_cost,vehicle_id")
      .eq("id", jobCardId)
      .single();

    if (jobError || !jobCard) {
      throw new Error(jobError?.message ?? "Job card not found.");
    }

    const { data: vehicle, error: vehicleError } = await supabase
      .from("vehicles")
      .select("id,client_id,model,license_plate")
      .eq("id", jobCard.vehicle_id)
      .single();

    if (vehicleError || !vehicle) {
      throw new Error(vehicleError?.message ?? "Vehicle not found.");
    }

    if (vehicle.client_id !== user.id && profile.role !== "admin") {
      return new Response(JSON.stringify({ error: "Forbidden." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 403,
      });
    }

    if (jobCard.status !== "ready") {
      throw new Error("Job card must be ready before payment.");
    }

    const customer = await stripe.customers.create({
      email: profile.email,
      name: profile.full_name,
      metadata: {
        profileId: profile.id,
      },
    });

    const ephemeralKey = await stripe.ephemeralKeys.create(
      { customer: customer.id },
      { apiVersion: "2024-06-20" },
    );

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(Number(jobCard.total_cost) * 100),
      currency,
      customer: customer.id,
      automatic_payment_methods: { enabled: true },
      metadata: {
        jobCardId: jobCard.id,
        profileId: profile.id,
        vehicleId: vehicle.id,
        licensePlate: vehicle.license_plate,
      },
    });

    return new Response(
      JSON.stringify({
        clientSecret: paymentIntent.client_secret,
        customerId: customer.id,
        ephemeralKeySecret: ephemeralKey.secret,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error ? error.message : "Unexpected backend error.",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      },
    );
  }
});
