import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { queryKeys } from "@/src/hooks/query-core";
import { isDemoMode } from "@/src/lib/env";
import { supabase } from "@/src/lib/supabase";

export function useRealtimeGarageSync(enabled = true) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const liveSupabase = supabase;

    if (!enabled || isDemoMode || !liveSupabase) {
      return;
    }

    const channel = liveSupabase
      .channel("garage-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "job_cards" },
        () => {
          // Real-time invalidation lets the client stepper animate the new stage as soon as
          // the admin pushes a status update, instead of waiting for a manual refresh.
          queryClient.invalidateQueries({ queryKey: ["client-workspace"] });
          queryClient.invalidateQueries({
            queryKey: queryKeys.adminWorkspace(),
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "quotes" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["client-workspace"] });
          queryClient.invalidateQueries({
            queryKey: queryKeys.adminWorkspace(),
          });
        },
      )
      .subscribe();

    return () => {
      liveSupabase.removeChannel(channel);
    };
  }, [enabled, queryClient]);
}
