export type UserRole = "client" | "admin";
export type VehicleType = "Sedan" | "SUV" | "Truck" | "Van" | "Motorbike";
export type JobStatus =
  | "diagnosing"
  | "parts_ordered"
  | "in_progress"
  | "ready"
  | "completed";
export type QuoteStatus = "pending" | "approved" | "refused";

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  phone: string;
}

export interface Vehicle {
  id: string;
  client_id: string;
  type: string;
  model: string;
  year: number;
  license_plate: string;
}

export interface JobCard {
  id: string;
  vehicle_id: string;
  status: JobStatus;
  total_cost: number;
}

export interface Quote {
  id: string;
  job_card_id: string;
  description: string;
  price: number;
  status: QuoteStatus;
}

export interface JobCardBundle extends JobCard {
  vehicle: Vehicle;
  client: Profile;
  quotes: Quote[];
}

export interface QuoteBundle extends Quote {
  job: JobCard;
  vehicle: Vehicle;
}

export interface CustomerProfile extends Profile {
  vehicles: Array<Vehicle & { activeJob?: JobCard | null }>;
}

export interface DashboardMetrics {
  revenue: number;
  carsInShop: number;
  pendingApprovals: number;
}

export interface ClientWorkspace {
  vehicles: Vehicle[];
  jobs: JobCardBundle[];
  quotes: QuoteBundle[];
}

export interface AdminWorkspace {
  metrics: DashboardMetrics;
  customers: CustomerProfile[];
  jobs: JobCardBundle[];
}

export interface AuthIdentity {
  id: string;
  email: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "id"> & { id?: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      vehicles: {
        Row: Vehicle;
        Insert: Omit<Vehicle, "id"> & { id?: string };
        Update: Partial<Vehicle>;
        Relationships: [];
      };
      job_cards: {
        Row: JobCard;
        Insert: Omit<JobCard, "id"> & { id?: string };
        Update: Partial<JobCard>;
        Relationships: [];
      };
      quotes: {
        Row: Quote;
        Insert: Omit<Quote, "id"> & { id?: string };
        Update: Partial<Quote>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
