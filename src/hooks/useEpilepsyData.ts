import { useLocalStorage } from "./useLocalStorage";
import { SeizureNote, Medication } from "@/types/epilepsy";
import { useCallback, useMemo } from "react";
import { differenceInDays, subDays, format, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval } from "date-fns";

export function useEpilepsyData() {
  const [seizures, setSeizures] = useLocalStorage<SeizureNote[]>("epilepsy-seizures", []);
  const [medications, setMedications] = useLocalStorage<Medication[]>("epilepsy-medications", []);

  // Seizure CRUD
  const addSeizure = useCallback((seizure: Omit<SeizureNote, "id">) => {
    setSeizures((prev) => [...prev, { ...seizure, id: crypto.randomUUID() }]);
  }, [setSeizures]);

  const importSeizures = useCallback((seizures: Omit<SeizureNote, "id">[]) => {
    setSeizures((prev) => [
      ...prev,
      ...seizures.map((s) => ({ ...s, id: crypto.randomUUID() })),
    ]);
  }, [setSeizures]);

  const updateSeizure = useCallback((id: string, data: Partial<SeizureNote>) => {
    setSeizures((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)));
  }, [setSeizures]);

  const deleteSeizure = useCallback((id: string) => {
    setSeizures((prev) => prev.filter((s) => s.id !== id));
  }, [setSeizures]);

  const getSeizuresForDate = useCallback((date: string) => {
    return seizures.filter((s) => s.date === date);
  }, [seizures]);

  // Medication CRUD
  const addMedication = useCallback((med: Omit<Medication, "id">) => {
    setMedications((prev) => [...prev, { ...med, id: crypto.randomUUID() }]);
  }, [setMedications]);

  const updateMedication = useCallback((id: string, data: Partial<Medication>) => {
    setMedications((prev) => prev.map((m) => (m.id === id ? { ...m, ...data } : m)));
  }, [setMedications]);

  const deleteMedication = useCallback((id: string) => {
    setMedications((prev) => prev.filter((m) => m.id !== id));
  }, [setMedications]);

  const currentMedications = useMemo(() => {
    return medications.filter((m) => !m.endDate);
  }, [medications]);

  const historicalMedications = useMemo(() => {
    return medications.filter((m) => !!m.endDate);
  }, [medications]);

  // Stats
  const stats = useMemo(() => {
    const today = new Date();
    const thirtyDaysAgo = subDays(today, 30);
    const todayStr = format(today, "yyyy-MM-dd");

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

  // Chart data: seizure count per week for last 3 months
  const chartData = useMemo(() => {
    const today = new Date();
    const threeMonthsAgo = subDays(today, 90);
    const weeks: { label: string; count: number }[] = [];

    for (let i = 0; i < 12; i++) {
      const weekStart = subDays(today, (11 - i) * 7 + 6);
      const weekEnd = subDays(today, (11 - i) * 7);
      const count = seizures.filter((s) => {
        const d = new Date(s.date);
        return d >= weekStart && d <= weekEnd;
      }).length;
      weeks.push({
        label: format(weekEnd, "MMM d"),
        count,
      });
    }
    return weeks;
  }, [seizures]);

  // Days with seizures for a given month
  const getSeizureDatesForMonth = useCallback((year: number, month: number) => {
    const start = startOfMonth(new Date(year, month));
    const end = endOfMonth(new Date(year, month));
    const dates = new Set<string>();
    seizures.forEach((s) => {
      const d = new Date(s.date);
      if (isWithinInterval(d, { start, end })) {
        dates.add(s.date);
      }
    });
    return dates;
  }, [seizures]);

  return {
    seizures,
    medications,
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
