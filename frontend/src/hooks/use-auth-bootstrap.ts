import { useEffect } from "react";

import { authService } from "@/src/services/auth-service";
import { useAuthStore } from "@/src/state/auth-store";

export function useAuthBootstrap() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const markBootstrapped = useAuthStore((state) => state.markBootstrapped);

  useEffect(() => {
    let isMounted = true;

    authService
      .getInitialSession()
      .then((session) => {
        if (!isMounted) {
          return;
        }

        if (session) {
          setAuth(session);
          return;
        }

        clearAuth();
      })
      .catch(() => {
        if (isMounted) {
          markBootstrapped();
        }
      });

    const subscription = authService.subscribe(({ session }) => {
      if (!isMounted) {
        return;
      }

      if (session) {
        setAuth(session);
        return;
      }

      clearAuth();
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [clearAuth, markBootstrapped, setAuth]);
}
