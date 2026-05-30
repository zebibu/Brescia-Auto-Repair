import {
    QueryKey,
    UseMutationOptions,
    UseQueryOptions,
    useMutation,
    useQuery,
} from "@tanstack/react-query";

export const queryKeys = {
  clientWorkspace: (clientId: string) =>
    ["client-workspace", clientId] as const,
  adminWorkspace: () => ["admin-workspace"] as const,
};

export function useAppQuery<TData>(
  options: UseQueryOptions<TData, Error, TData, QueryKey>,
) {
  return useQuery(options);
}

export function useAppMutation<TData, TVariables>(
  options: UseMutationOptions<TData, Error, TVariables>,
) {
  return useMutation(options);
}
