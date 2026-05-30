import { JobCard, Profile, Quote, Vehicle } from "@/src/types/database";

export const demoProfiles: Profile[] = [
  {
    id: "client-1",
    email: "client@garage.app",
    role: "client",
    full_name: "Mina Carter",
    phone: "+251 911 000 111",
  },
  {
    id: "client-2",
    email: "sarah@garage.app",
    role: "client",
    full_name: "Sarah Tadesse",
    phone: "+251 911 444 555",
  },
  {
    id: "admin-1",
    email: "admin@garage.app",
    role: "admin",
    full_name: "Samir Bekele",
    phone: "+251 911 222 333",
  },
];

const demoVehiclesSeed: Vehicle[] = [
  {
    id: "vehicle-1",
    client_id: "client-1",
    type: "SUV",
    model: "Toyota Rav4",
    year: 2022,
    license_plate: "AA-23145",
  },
  {
    id: "vehicle-2",
    client_id: "client-1",
    type: "Sedan",
    model: "Hyundai Elantra",
    year: 2020,
    license_plate: "AA-88712",
  },
  {
    id: "vehicle-3",
    client_id: "client-2",
    type: "Truck",
    model: "Ford Ranger",
    year: 2021,
    license_plate: "OR-12931",
  },
];

const demoJobCardsSeed: JobCard[] = [
  {
    id: "job-1",
    vehicle_id: "vehicle-1",
    status: "parts_ordered",
    total_cost: 140,
  },
  {
    id: "job-2",
    vehicle_id: "vehicle-2",
    status: "ready",
    total_cost: 260,
  },
  {
    id: "job-3",
    vehicle_id: "vehicle-3",
    status: "diagnosing",
    total_cost: 0,
  },
];

const demoQuotesSeed: Quote[] = [
  {
    id: "quote-1",
    job_card_id: "job-1",
    description: "Front brake pad replacement",
    price: 140,
    status: "approved",
  },
  {
    id: "quote-2",
    job_card_id: "job-2",
    description: "Synthetic oil change and filter",
    price: 60,
    status: "approved",
  },
  {
    id: "quote-3",
    job_card_id: "job-2",
    description: "Wheel alignment correction",
    price: 200,
    status: "approved",
  },
  {
    id: "quote-4",
    job_card_id: "job-3",
    description: "Suspension diagnostics",
    price: 90,
    status: "pending",
  },
];

interface DemoDb {
  profiles: Profile[];
  vehicles: Vehicle[];
  jobCards: JobCard[];
  quotes: Quote[];
}

const demoDb: DemoDb = {
  profiles: [...demoProfiles],
  vehicles: [...demoVehiclesSeed],
  jobCards: [...demoJobCardsSeed],
  quotes: [...demoQuotesSeed],
};

export function getDemoSnapshot(): DemoDb {
  return {
    profiles: demoDb.profiles.map((item) => ({ ...item })),
    vehicles: demoDb.vehicles.map((item) => ({ ...item })),
    jobCards: demoDb.jobCards.map((item) => ({ ...item })),
    quotes: demoDb.quotes.map((item) => ({ ...item })),
  };
}

export function mutateDemoDb(mutator: (state: DemoDb) => void) {
  mutator(demoDb);
}

export function createDemoId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}
