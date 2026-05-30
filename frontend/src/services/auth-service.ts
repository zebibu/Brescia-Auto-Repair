import { AuthChangeEvent, Session } from "@supabase/supabase-js";

import { demoProfiles } from "@/src/data/demo-db";
import { isDemoMode } from "@/src/lib/env";
import { supabase } from "@/src/lib/supabase";
import { AuthIdentity, Profile } from "@/src/types/database";

let demoSession: { user: AuthIdentity; profile: Profile } | null = null;
const demoListeners = new Set<
  (event: AuthChangeEvent, session: Session | null) => void
>();

function toIdentity(profile: Profile): AuthIdentity {
  return { id: profile.id, email: profile.email };
}

function sessionFromProfile(profile: Profile): Session {
  return {
    access_token: "demo-access-token",
    refresh_token: "demo-refresh-token",
    expires_at: Date.now() + 60 * 60 * 1000,
    expires_in: 3600,
    token_type: "bearer",
    user: {
      id: profile.id,
      app_metadata: {},
      user_metadata: {},
      aud: "authenticated",
      created_at: new Date().toISOString(),
      email: profile.email,
    },
  } as Session;
}

async function getLiveProfile(userId: string): Promise<Profile> {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Profile not found.");
  }

  return data;
}

export const authService = {
  async signIn(
    email: string,
    password: string,
  ): Promise<{ user: AuthIdentity; profile: Profile }> {
    if (isDemoMode) {
      const role = email.toLowerCase().includes("admin") ? "admin" : "client";
      const profile =
        demoProfiles.find((item) => item.role === role) ?? demoProfiles[0];
      demoSession = { user: toIdentity(profile), profile };
      const session = sessionFromProfile(profile);
      demoListeners.forEach((listener) => listener("SIGNED_IN", session));
      return demoSession;
    }

    if (!supabase) {
      throw new Error("Supabase is not configured.");
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      throw new Error(error?.message ?? "Unable to sign in.");
    }

    const profile = await getLiveProfile(data.user.id);
    return {
      user: { id: data.user.id, email: data.user.email ?? email },
      profile,
    };
  },

  async signOut(): Promise<void> {
    if (isDemoMode) {
      demoSession = null;
      demoListeners.forEach((listener) => listener("SIGNED_OUT", null));
      return;
    }

    if (!supabase) {
      return;
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }
  },

  async getInitialSession(): Promise<{
    user: AuthIdentity;
    profile: Profile;
  } | null> {
    if (isDemoMode) {
      return demoSession;
    }

    if (!supabase) {
      return null;
    }

    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session?.user) {
      return null;
    }

    const profile = await getLiveProfile(data.session.user.id);
    return {
      user: {
        id: data.session.user.id,
        email: data.session.user.email ?? profile.email,
      },
      profile,
    };
  },

  subscribe(
    callback: (payload: {
      event: AuthChangeEvent;
      session: { user: AuthIdentity; profile: Profile } | null;
    }) => void,
  ) {
    if (isDemoMode) {
      const listener = (event: AuthChangeEvent, session: Session | null) => {
        if (!session?.user?.id) {
          callback({ event, session: null });
          return;
        }

        const profile =
          demoProfiles.find((item) => item.id === session.user.id) ??
          demoProfiles[0];
        callback({ event, session: { user: toIdentity(profile), profile } });
      };

      demoListeners.add(listener);
      return {
        unsubscribe: () => {
          demoListeners.delete(listener);
        },
      };
    }

    if (!supabase) {
      return { unsubscribe: () => undefined };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!session?.user?.id) {
        callback({ event, session: null });
        return;
      }

      const profile = await getLiveProfile(session.user.id);
      callback({
        event,
        session: {
          user: {
            id: session.user.id,
            email: session.user.email ?? profile.email,
          },
          profile,
        },
      });
    });

    return subscription;
  },
};
