"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useSessionStore } from "@/store/sessionStore";

export function useAuthSession() {
  const { setSession, clearSession, setHydrated } = useSessionStore();

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (session?.user && session.access_token) {
        setSession({
          user: { id: session.user.id, email: session.user.email || "" },
          accessToken: session.access_token,
        });
      } else {
        clearSession();
      }
      setHydrated(true);
    };

    bootstrap();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user && session.access_token) {
        setSession({
          user: { id: session.user.id, email: session.user.email || "" },
          accessToken: session.access_token,
        });
      } else {
        clearSession();
      }
      setHydrated(true);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [clearSession, setHydrated, setSession]);
}
