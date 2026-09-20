import { SeizureNote, Medication } from "@/types/epilepsy";
import { useCallback, useEffect, useMemo, useState } from "react";
import { differenceInDays, subDays, format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { useAuth } from "./useAuth";
import { toast } from "sonner";

type SeizureRow = {
  id: string;
  date: string;
  time: string;
  duration: string;
  type: string;
  triggers: string;
  notes: string;
};

type MedicationRow = {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  side_effects: string;
};

const mapSeizure = (r: SeizureRow): SeizureNote => ({
  id: r.id,
  date: r.date,
  time: r.time ?? "",
  duration: r.duration ?? "",
  type: r.type ?? "",
  triggers: r.triggers ?? "",
  notes: r.notes ?? "",
});

const mapMedication = (r: MedicationRow): Medication => ({
  id: r.id,
  name: r.name,
  dosage: r.dosage ?? "",
  frequency: r.frequency ?? "",
  startDate: r.start_date,
  endDate: r.end_date ?? undefined,
  sideEffects: r.side_effects ?? "",
});

const MIGRATION_FLAG = "epilepsy-cloud-migrated";

export function useEpilepsyData() {
  const { user } = useAuth();
  const [seizures, setSeizures] = useState<SeizureNote[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [journalId, setJournalId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const ensureJournal = useCallback(async () => {
    if (!user) return null;
    if (journalId) return journalId;
    await supabase.rpc("bootstrap_journals");
    const { data } = await supabase
      .from("journal_members")
      .select("journal_id, role")
      .eq("user_id", user.id)
      .order("role", { ascending: true })
      .limit(1)
      .maybeSingle();
    const id = data?.journal_id ?? null;
    setJournalId(id);
    return id;
  }, [user, journalId]);

  const refresh = useCallback(async () => {
    if (!user) {
      setSeizures([]);
      setMedications([]);
      setLoading(false);
      return;
    }
    const [s, m] = await Promise.all([
      supabase.from("seizures").select("*").order("date", { ascending: false }),
      supabase.from("medications").select("*").order("start_date", { ascending: false }),
    ]);
    if (s.error) toast.error("Could not load seizure entries");
    if (m.error) toast.error("Could not load medications");
    setSeizures(((s.data ?? []) as SeizureRow[]).map(mapSeizure));
    setMedications(((m.data ?? []) as MedicationRow[]).map(mapMedication));
    setLoading(false);
  }, [user]);

  // One-time migration of any locally stored data into the cloud
  useEffect(() => {
    if (!user) return;
    const run = async () => {
      const jid = await ensureJournal();
      const flagKey = `${MIGRATION_FLAG}-${user.id}`;
      if (!localStorage.getItem(flagKey)) {
        try {
          const localSeizures: SeizureNote[] = JSON.parse(localStorage.getItem("epilepsy-seizures") || "[]");
          const localMeds: Medication[] = JSON.parse(localStorage.getItem("epilepsy-medications") || "[]");
          if (localSeizures.length) {
            await supabase.from("seizures").insert(
              localSeizures.map((s) => ({
                user_id: user.id,
                journal_id: jid,
                date: s.date,
                time: s.time ?? "",
                duration: s.duration ?? "",
                type: s.type ?? "",
                triggers: s.triggers ?? "",
                notes: s.notes ?? "",
              }))
            );
          }
          if (localMeds.length) {
            await supabase.from("medications").insert(
              localMeds.map((m) => ({
                user_id: user.id,
                journal_id: jid,
                name: m.name,
                dosage: m.dosage ?? "",
                frequency: m.frequency ?? "",
                start_date: m.startDate,
                end_date: m.endDate ?? null,
                side_effects: m.sideEffects ?? "",
              }))
            );
          }
          if (localSeizures.length || localMeds.length) {
            toast.success("Your existing entries were moved to the cloud");
          }
        } catch {
          // ignore malformed local data
        }
        localStorage.setItem(flagKey, "1");
      }
      await refresh();
    };
    run();
  }, [user, refresh, ensureJournal]);

  useEffect(() => {
    if (!user) {
      setSeizures([]);
      setMedications([]);
      setLoading(false);
    }
  }, [user]);

  // Seizure CRUD
  const addSeizure = useCallback(async (seizure: Omit<SeizureNote, "id">) => {
    if (!user) return;
    const jid = await ensureJournal();
    const { error } = await supabase.from("seizures").insert({ ...seizure, user_id: user.id, journal_id: jid });
    if (error) return toast.error("Could not save entry");
    await refresh();
  }, [user, refresh, ensureJournal]);

  const importSeizures = useCallback(async (rows: Omit<SeizureNote, "id">[]) => {
    if (!user) return;
    const jid = await ensureJournal();
    const { error } = await supabase.from("seizures").insert(rows.map((s) => ({ ...s, user_id: user.id, journal_id: jid })));
    if (error) return toast.error("Import failed");
    await refresh();
  }, [user, refresh, ensureJournal]);

  const updateSeizure = useCallback(async (id: string, data: Partial<SeizureNote>) => {
    const { id: _omit, ...rest } = data as SeizureNote;
    const { error } = await supabase.from("seizures").update(rest).eq("id", id);
    if (error) return toast.error("Could not update entry");
    await refresh();
  }, [refresh]);

  const deleteSeizure = useCallback(async (id: string) => {
    const { error } = await supabase.from("seizures").delete().eq("id", id);
    if (error) return toast.error("Could not delete entry");
    await refresh();
  }, [refresh]);

  const getSeizuresForDate = useCallback((date: string) => {
    return seizures.filter((s) => s.date === date);
  }, [seizures]);

  // Medication CRUD
  const addMedication = useCallback(async (med: Omit<Medication, "id">) => {
    if (!user) return;
    const jid = await ensureJournal();
    const { error } = await supabase.from("medications").insert({
      user_id: user.id,
      journal_id: jid,
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      start_date: med.startDate,
      end_date: med.endDate || null,
      side_effects: med.sideEffects,
    });
    if (error) return toast.error("Could not save medication");
    await refresh();
  }, [user, refresh, ensureJournal]);

  const updateMedication = useCallback(async (id: string, data: Partial<Medication>) => {
    const patch: TablesUpdate<"medications"> = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.dosage !== undefined) patch.dosage = data.dosage;
    if (data.frequency !== undefined) patch.frequency = data.frequency;
    if (data.startDate !== undefined) patch.start_date = data.startDate;
    if (data.endDate !== undefined) patch.end_date = data.endDate || null;
    if (data.sideEffects !== undefined) patch.side_effects = data.sideEffects;
    const { error } = await supabase.from("medications").update(patch).eq("id", id);
    if (error) return toast.error("Could not update medication");
    await refresh();
  }, [refresh]);

  const deleteMedication = useCallback(async (id: string) => {
    const { error } = await supabase.from("medications").delete().eq("id", id);
    if (error) return toast.error("Could not delete medication");
    await refresh();
  }, [refresh]);

  const currentMedications = useMemo(() => medications.filter((m) => !m.endDate), [medications]);
  const historicalMedications = useMemo(() => medications.filter((m) => !!m.endDate), [medications]);

  // Stats
  const stats = useMemo(() => {
    const today = new Date();
    const thirtyDaysAgo = subDays(today, 30);

    const sortedSeizures = [...seizures].sort((a, b) => b.date.localeCompare(a.date));
    const lastSeizureDate = sortedSeizures[0]?.date;
    const daysFree = lastSeizureDate
      ? differenceInDays(today, new Date(lastSeizureDate))
      : seizures.length === 0 ? null : 0;

    const seizuresLast30 = seizures.filter((s) => {
      const d = new Date(s.date);
      return d >= thirtyDaysAgo && d <= today;
    }).length;

    return { daysFree, seizuresLast30 };
  }, [seizures]);

  const chartData = useMemo(() => {
    const today = new Date();
    const weeks: { label: string; count: number }[] = [];
    for (let i = 0; i < 12; i++) {
      const weekStart = subDays(today, (11 - i) * 7 + 6);
      const weekEnd = subDays(today, (11 - i) * 7);
      const count = seizures.filter((s) => {
        const d = new Date(s.date);
        return d >= weekStart && d <= weekEnd;
      }).length;
      weeks.push({ label: format(weekEnd, "MMM d"), count });
    }
    return weeks;
  }, [seizures]);

  const getSeizureDatesForMonth = useCallback((year: number, month: number) => {
    const start = startOfMonth(new Date(year, month));
    const end = endOfMonth(new Date(year, month));
    const dates = new Set<string>();
    seizures.forEach((s) => {
      const d = new Date(s.date);
      if (isWithinInterval(d, { start, end })) dates.add(s.date);
    });
    return dates;
  }, [seizures]);

  return {
    seizures,
    medications,
    loading,
    refresh,
    addSeizure,
    importSeizures,
    updateSeizure,
    deleteSeizure,
    getSeizuresForDate,
    addMedication,
    updateMedication,
    deleteMedication,
    currentMedications,
    historicalMedications,
    stats,
    chartData,
    getSeizureDatesForMonth,
  };
}
