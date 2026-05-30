import {
    createDemoId,
    getDemoSnapshot,
    mutateDemoDb,
} from "@/src/data/demo-db";
import { isDemoMode } from "@/src/lib/env";
import { supabase } from "@/src/lib/supabase";
import {
    AdminWorkspace,
    ClientWorkspace,
    CustomerProfile,
    DashboardMetrics,
    JobCard,
    JobCardBundle,
    JobStatus,
    Profile,
    Quote,
    QuoteStatus,
    Vehicle,
} from "@/src/types/database";

interface CreateVehicleInput {
  type: string;
  model: string;
  year: number;
  license_plate: string;
}

interface CreateQuoteInput {
  jobCardId: string;
  description: string;
  price: number;
}

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  return supabase;
}

function calculateTotal(jobCardId: string, quotes: Quote[]) {
  return quotes
    .filter(
      (quote) => quote.job_card_id === jobCardId && quote.status === "approved",
    )
    .reduce((total, quote) => total + quote.price, 0);
}

function composeJobBundles(
  profiles: Profile[],
  vehicles: Vehicle[],
  jobCards: JobCard[],
  quotes: Quote[],
): JobCardBundle[] {
  return jobCards
    .map((job) => {
      const vehicle = vehicles.find((item) => item.id === job.vehicle_id);

      if (!vehicle) {
        return null;
      }

      const client = profiles.find((item) => item.id === vehicle.client_id);

      if (!client) {
        return null;
      }

      return {
        ...job,
        vehicle,
        client,
        quotes: quotes.filter((item) => item.job_card_id === job.id),
      };
    })
    .filter((item): item is JobCardBundle => item !== null);
}

function composeCustomers(
  profiles: Profile[],
  vehicles: Vehicle[],
  jobCards: JobCard[],
): CustomerProfile[] {
  return profiles
    .filter((profile) => profile.role === "client")
    .map((profile) => ({
      ...profile,
      vehicles: vehicles
        .filter((vehicle) => vehicle.client_id === profile.id)
        .map((vehicle) => ({
          ...vehicle,
          activeJob:
            jobCards.find(
              (job) =>
                job.vehicle_id === vehicle.id && job.status !== "completed",
            ) ?? null,
        })),
    }));
}

function composeMetrics(jobBundles: JobCardBundle[]): DashboardMetrics {
  return {
    revenue: jobBundles
      .filter((job) => job.status === "completed" || job.status === "ready")
      .reduce((total, job) => total + job.total_cost, 0),
    carsInShop: jobBundles.filter((job) => job.status !== "completed").length,
    pendingApprovals: jobBundles.reduce(
      (count, job) =>
        count + job.quotes.filter((quote) => quote.status === "pending").length,
      0,
    ),
  };
}

async function fetchLiveBase() {
  const client = assertSupabase();

  const [
    { data: profiles, error: profilesError },
    { data: vehicles, error: vehiclesError },
    { data: jobCards, error: jobCardsError },
    { data: quotes, error: quotesError },
  ] = await Promise.all([
    client.from("profiles").select("*"),
    client.from("vehicles").select("*"),
    client.from("job_cards").select("*"),
    client.from("quotes").select("*"),
  ]);

  const error = profilesError ?? vehiclesError ?? jobCardsError ?? quotesError;

  if (error || !profiles || !vehicles || !jobCards || !quotes) {
    throw new Error(error?.message ?? "Unable to load garage data.");
  }

  return { profiles, vehicles, jobCards, quotes };
}

async function refreshJobTotal(jobCardId: string) {
  if (isDemoMode) {
    mutateDemoDb((state) => {
      const job = state.jobCards.find((item) => item.id === jobCardId);

      if (job) {
        job.total_cost = calculateTotal(jobCardId, state.quotes);
      }
    });

    return;
  }

  const client = assertSupabase();
  const { data: quotes, error } = await client
    .from("quotes")
    .select("*")
    .eq("job_card_id", jobCardId);

  if (error || !quotes) {
    throw new Error(error?.message ?? "Unable to refresh quote total.");
  }

  const { error: updateError } = await client
    .from("job_cards")
    .update({ total_cost: calculateTotal(jobCardId, quotes) })
    .eq("id", jobCardId);

  if (updateError) {
    throw new Error(updateError.message);
  }
}

export const garageService = {
  async getClientWorkspace(clientId: string): Promise<ClientWorkspace> {
    if (isDemoMode) {
      const snapshot = getDemoSnapshot();
      const vehicles = snapshot.vehicles.filter(
        (vehicle) => vehicle.client_id === clientId,
      );
      const jobs = composeJobBundles(
        snapshot.profiles,
        vehicles,
        snapshot.jobCards.filter((job) =>
          vehicles.some((vehicle) => vehicle.id === job.vehicle_id),
        ),
        snapshot.quotes,
      );

      return {
        vehicles,
        jobs,
        quotes: snapshot.quotes
          .filter((quote) => jobs.some((job) => job.id === quote.job_card_id))
          .map((quote) => {
            const job = jobs.find((item) => item.id === quote.job_card_id)!;
            return {
              ...quote,
              job,
              vehicle: job.vehicle,
            };
          }),
      };
    }

    const client = assertSupabase();
    const { data: vehicles, error: vehiclesError } = await client
      .from("vehicles")
      .select("*")
      .eq("client_id", clientId)
      .order("year", { ascending: false });

    if (vehiclesError || !vehicles) {
      throw new Error(vehiclesError?.message ?? "Unable to load vehicles.");
    }

    const vehicleIds = vehicles.map((vehicle) => vehicle.id);
    const { data: profiles, error: profilesError } = await client
      .from("profiles")
      .select("*")
      .eq("id", clientId);

    if (profilesError || !profiles.length) {
      throw new Error(profilesError?.message ?? "Unable to load profile.");
    }

    const { data: jobCards, error: jobCardsError } = vehicleIds.length
      ? await client.from("job_cards").select("*").in("vehicle_id", vehicleIds)
      : { data: [], error: null };

    if (jobCardsError || !jobCards) {
      throw new Error(jobCardsError?.message ?? "Unable to load job cards.");
    }

    const jobCardIds = jobCards.map((job) => job.id);
    const { data: quotes, error: quotesError } = jobCardIds.length
      ? await client.from("quotes").select("*").in("job_card_id", jobCardIds)
      : { data: [], error: null };

    if (quotesError || !quotes) {
      throw new Error(quotesError?.message ?? "Unable to load quotes.");
    }

    const jobs = composeJobBundles(profiles, vehicles, jobCards, quotes);

    return {
      vehicles,
      jobs,
      quotes: quotes.map((quote) => {
        const job = jobs.find((item) => item.id === quote.job_card_id)!;
        return { ...quote, job, vehicle: job.vehicle };
      }),
    };
  },

  async getAdminWorkspace(): Promise<AdminWorkspace> {
    const snapshot = isDemoMode ? getDemoSnapshot() : await fetchLiveBase();
    const jobs = composeJobBundles(
      snapshot.profiles,
      snapshot.vehicles,
      snapshot.jobCards,
      snapshot.quotes,
    );

    return {
      metrics: composeMetrics(jobs),
      customers: composeCustomers(
        snapshot.profiles,
        snapshot.vehicles,
        snapshot.jobCards,
      ),
      jobs,
    };
  },

  async createVehicle(clientId: string, input: CreateVehicleInput) {
    if (isDemoMode) {
      mutateDemoDb((state) => {
        state.vehicles.unshift({
          id: createDemoId("vehicle"),
          client_id: clientId,
          ...input,
        });
      });

      return;
    }

    const client = assertSupabase();
    const { error } = await client
      .from("vehicles")
      .insert({ client_id: clientId, ...input });

    if (error) {
      throw new Error(error.message);
    }
  },

  async removeVehicle(vehicleId: string) {
    if (isDemoMode) {
      mutateDemoDb((state) => {
        const activeJob = state.jobCards.find(
          (job) => job.vehicle_id === vehicleId && job.status !== "completed",
        );

        if (activeJob) {
          throw new Error(
            "Complete the active repair ticket before removing this vehicle.",
          );
        }

        state.vehicles = state.vehicles.filter(
          (vehicle) => vehicle.id !== vehicleId,
        );
      });

      return;
    }

    const client = assertSupabase();
    const { data: jobs, error: jobsError } = await client
      .from("job_cards")
      .select("id,status")
      .eq("vehicle_id", vehicleId);

    if (jobsError) {
      throw new Error(jobsError.message);
    }

    if (jobs.some((job) => job.status !== "completed")) {
      throw new Error(
        "Complete the active repair ticket before removing this vehicle.",
      );
    }

    const { error } = await client
      .from("vehicles")
      .delete()
      .eq("id", vehicleId);

    if (error) {
      throw new Error(error.message);
    }
  },

  async respondToQuote(
    quoteId: string,
    status: Exclude<QuoteStatus, "pending">,
  ) {
    if (isDemoMode) {
      let jobCardId = "";
      mutateDemoDb((state) => {
        const quote = state.quotes.find((item) => item.id === quoteId);

        if (!quote) {
          throw new Error("Quote not found.");
        }

        quote.status = status;
        jobCardId = quote.job_card_id;
      });
      await refreshJobTotal(jobCardId);
      return;
    }

    const client = assertSupabase();
    const { data, error } = await client
      .from("quotes")
      .update({ status })
      .eq("id", quoteId)
      .select("job_card_id")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Unable to update quote.");
    }

    await refreshJobTotal(data.job_card_id);
  },

  async createJobCard(vehicleId: string) {
    if (isDemoMode) {
      mutateDemoDb((state) => {
        state.jobCards.unshift({
          id: createDemoId("job"),
          vehicle_id: vehicleId,
          status: "diagnosing",
          total_cost: 0,
        });
      });
      return;
    }

    const client = assertSupabase();
    const { error } = await client
      .from("job_cards")
      .insert({ vehicle_id: vehicleId, status: "diagnosing", total_cost: 0 });

    if (error) {
      throw new Error(error.message);
    }
  },

  async updateJobStatus(jobCardId: string, status: JobStatus) {
    if (isDemoMode) {
      mutateDemoDb((state) => {
        const job = state.jobCards.find((item) => item.id === jobCardId);

        if (!job) {
          throw new Error("Job card not found.");
        }

        job.status = status;
      });
      return;
    }

    const client = assertSupabase();
    const { error } = await client
      .from("job_cards")
      .update({ status })
      .eq("id", jobCardId);

    if (error) {
      throw new Error(error.message);
    }
  },

  async createQuote(input: CreateQuoteInput) {
    if (isDemoMode) {
      mutateDemoDb((state) => {
        state.quotes.unshift({
          id: createDemoId("quote"),
          job_card_id: input.jobCardId,
          description: input.description,
          price: input.price,
          status: "pending",
        });
      });
      return;
    }

    const client = assertSupabase();
    const { error } = await client.from("quotes").insert({
      job_card_id: input.jobCardId,
      description: input.description,
      price: input.price,
      status: "pending",
    });

    if (error) {
      throw new Error(error.message);
    }
  },

  async markJobPaid(jobCardId: string) {
    await this.updateJobStatus(jobCardId, "completed");
  },
};

export type { CreateQuoteInput, CreateVehicleInput };

