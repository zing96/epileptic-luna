import { useRef } from "react";
import { format } from "date-fns";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeizureNote, Medication, FREQUENCY_OPTIONS } from "@/types/epilepsy";

interface ReportViewProps {
  seizures: SeizureNote[];
  currentMedications: Medication[];
  historicalMedications: Medication[];
  daysFree: number | null;
  seizuresLast30: number;
}

export function ReportView({ seizures, currentMedications, historicalMedications, daysFree, seizuresLast30 }: ReportViewProps) {
  const handlePrint = () => {
    window.print();
  };

  const sortedSeizures = [...seizures].sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <h2 className="text-lg font-semibold text-foreground">Report</h2>
        <Button onClick={handlePrint} className="gap-2">
          <Printer className="h-4 w-4" /> Generate Report
        </Button>
      </div>

      {/* Printable content */}
      <div className="bg-card border rounded-lg p-6 space-y-6 print:border-none print:shadow-none">
        <div className="text-center border-b pb-4">
          <h1 className="text-xl font-bold text-card-foreground">Epilepsy Management Report</h1>
          <p className="text-sm text-muted-foreground">Generated {format(new Date(), "MMMM d, yyyy")}</p>
        </div>

        {/* Summary */}
        <div>
          <h3 className="font-semibold text-card-foreground mb-2">Summary</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-muted rounded p-2">
              <span className="text-muted-foreground">Days Seizure-Free:</span>{" "}
              <span className="font-semibold">{daysFree ?? "N/A"}</span>
            </div>
            <div className="bg-muted rounded p-2">
              <span className="text-muted-foreground">Seizures (30 days):</span>{" "}
              <span className="font-semibold">{seizuresLast30}</span>
            </div>
          </div>
        </div>

        {/* Current Medications */}
        <div>
          <h3 className="font-semibold text-card-foreground mb-2">Current Medications</h3>
          {currentMedications.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">None</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-1">Drug</th>
                  <th className="pb-1">Dosage</th>
                  <th className="pb-1">Frequency</th>
                  <th className="pb-1">Started</th>
                </tr>
              </thead>
              <tbody>
                {currentMedications.map((m) => (
                  <tr key={m.id} className="border-b last:border-0">
                    <td className="py-1.5 font-medium">{m.name}</td>
                    <td className="py-1.5">{m.dosage}</td>
                    <td className="py-1.5">{FREQUENCY_OPTIONS.find((f) => f.value === m.frequency)?.label || m.frequency}</td>
                    <td className="py-1.5">{format(new Date(m.startDate + "T00:00:00"), "MMM d, yyyy")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent Seizures */}
        <div>
          <h3 className="font-semibold text-card-foreground mb-2">Recent Seizure Log (last 20)</h3>
          {sortedSeizures.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">No seizures recorded.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-1">Date</th>
                  <th className="pb-1">Time</th>
                  <th className="pb-1">Type</th>
                  <th className="pb-1">Duration</th>
                  <th className="pb-1">Triggers</th>
                </tr>
              </thead>
              <tbody>
                {sortedSeizures.slice(0, 20).map((s) => (
                  <tr key={s.id} className="border-b last:border-0">
                    <td className="py-1.5">{format(new Date(s.date + "T00:00:00"), "MMM d, yyyy")}</td>
                    <td className="py-1.5">{s.time}</td>
                    <td className="py-1.5">{s.type}</td>
                    <td className="py-1.5">{s.duration || "—"}</td>
                    <td className="py-1.5">{s.triggers || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
