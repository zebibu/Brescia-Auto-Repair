import { useQueryClient } from "@tanstack/react-query";

import { queryKeys, useAppMutation, useAppQuery } from "@/src/hooks/query-core";
import {
    CreateQuoteInput,
    CreateVehicleInput,
    garageService,
} from "@/src/services/garage-service";
import { paymentService } from "@/src/services/payment-service";
import { JobStatus, QuoteStatus } from "@/src/types/database";

function invalidateWorkspace(
  queryClient: ReturnType<typeof useQueryClient>,
  clientId?: string,
) {
  if (clientId) {
    queryClient.invalidateQueries({
      queryKey: queryKeys.clientWorkspace(clientId),
    });
  }

  queryClient.invalidateQueries({ queryKey: queryKeys.adminWorkspace() });
}

export function useClientWorkspace(clientId?: string) {
  return useAppQuery({
    enabled: Boolean(clientId),
    queryKey: queryKeys.clientWorkspace(clientId ?? "guest"),
    queryFn: () => garageService.getClientWorkspace(clientId!),
  });
}

export function useAdminWorkspace() {
  return useAppQuery({
    queryKey: queryKeys.adminWorkspace(),
    queryFn: () => garageService.getAdminWorkspace(),
  });
}

export function useCreateVehicle(clientId?: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: (input: CreateVehicleInput) =>
      garageService.createVehicle(clientId!, input),
    onSuccess: () => invalidateWorkspace(queryClient, clientId),
  });
}

export function useRemoveVehicle(clientId?: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: (vehicleId: string) => garageService.removeVehicle(vehicleId),
    onSuccess: () => invalidateWorkspace(queryClient, clientId),
  });
}

export function useRespondToQuote(clientId?: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: ({
      quoteId,
      status,
    }: {
      quoteId: string;
      status: Exclude<QuoteStatus, "pending">;
    }) => garageService.respondToQuote(quoteId, status),
    onSuccess: () => invalidateWorkspace(queryClient, clientId),
  });
}

export function useCreateJobCard(clientId?: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: (vehicleId: string) => garageService.createJobCard(vehicleId),
    onSuccess: () => invalidateWorkspace(queryClient, clientId),
  });
}

export function useUpdateJobStatus(clientId?: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: ({
      jobCardId,
      status,
    }: {
      jobCardId: string;
      status: JobStatus;
    }) => garageService.updateJobStatus(jobCardId, status),
    onSuccess: () => invalidateWorkspace(queryClient, clientId),
  });
}

export function useCreateQuote(clientId?: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: (input: CreateQuoteInput) => garageService.createQuote(input),
    onSuccess: () => invalidateWorkspace(queryClient, clientId),
  });
}

export function useSettleReadyJob(clientId?: string) {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: (jobCardId: string) => paymentService.settleJob(jobCardId),
    onSuccess: () => invalidateWorkspace(queryClient, clientId),
  });
}
