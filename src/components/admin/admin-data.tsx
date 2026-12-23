"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Appointment, AppointmentStatus, Service } from "@/types";
import { useToast } from "../ui";
import { api, errorMessage } from "../lib/api";
import { statusMeta } from "../lib/format";

interface AdminData {
  services: Service[] | null;
  appointments: Appointment[] | null;
  error: string | null;
  reload: () => Promise<void>;
  serviceById: (id: string) => Service | undefined;
  updateStatus: (id: string, status: AppointmentStatus) => Promise<void>;
  upsertService: (service: Service) => void;
}

const AdminDataContext = createContext<AdminData | null>(null);

export function useAdminData(): AdminData {
  const value = useContext(AdminDataContext);
  if (!value) throw new Error("useAdminData debe usarse dentro de <AdminDataProvider>.");
  return value;
}

const successText: Record<AppointmentStatus, string> = {
  pending: "Cita marcada como pendiente.",
  confirmed: "Cita confirmada.",
  completed: "Cita marcada como completada.",
  cancelled: "Cita cancelada.",
};

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [services, setServices] = useState<Service[] | null>(null);
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const [s, a] = await Promise.all([api.services.list(), api.appointments.list({ order: "asc" })]);
      setServices(s);
      setAppointments(a);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const updateStatus = useCallback(async (id: string, status: AppointmentStatus) => {
    let previous: Appointment | undefined;
    setAppointments((all) => all?.map((a) => {
      if (a.id !== id) return a;
      previous = a;
      return { ...a, status };
    }) ?? all);
    try {
      const updated = await api.appointments.setStatus(id, status);
      setAppointments((all) => all?.map((a) => (a.id === id ? updated : a)) ?? all);
      toast(successText[status]);
    } catch (e) {
      if (previous) {
        const original = previous;
        setAppointments((all) => all?.map((a) => (a.id === id ? original : a)) ?? all);
      }
      toast(`No se pudo cambiar a "${statusMeta[status].label}": ${errorMessage(e)}`, "error");
    }
  }, [toast]);

  const upsertService = useCallback((service: Service) => {
    setServices((all) => {
      if (!all) return [service];
      return all.some((s) => s.id === service.id) ? all.map((s) => (s.id === service.id ? service : s)) : [...all, service];
    });
  }, []);

  const value = useMemo<AdminData>(() => ({
    services,
    appointments,
    error,
    reload,
    serviceById: (id) => services?.find((s) => s.id === id),
    updateStatus,
    upsertService,
  }), [services, appointments, error, reload, updateStatus, upsertService]);

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}
