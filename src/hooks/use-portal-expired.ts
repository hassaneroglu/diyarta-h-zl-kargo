import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PortalError, clearPortalCache, clearSession } from "@/lib/portal-session";

/** Sağlayıcı 401 dönerse oturumu kapatıp giriş ekranına gönderir. */
export function usePortalExpired(error: unknown) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!(error instanceof PortalError) || error.status !== 401) return;
    clearSession();
    clearPortalCache(queryClient);
    toast.error(error.message);
    void navigate({ to: "/kurumsal-giris" });
  }, [error, navigate, queryClient]);
}
