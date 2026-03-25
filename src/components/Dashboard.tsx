import { Shield, TrendingDown, Pill, CalendarCheck } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Medication } from "@/types/epilepsy";

interface DashboardProps {
  daysFree: number | null;
  seizuresLast30: number;
  currentMedications: Medication[];
  chartData: { label: string; count: number }[];
}

function StatCard({ icon: Icon, label, value, accent }: { icon: any; label: string; value: string; accent?: string }) {
  return (
    <div className="bg-card border rounded-lg p-4 flex items-center gap-4 animate-fade-in">
      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${accent || "bg-primary/10 text-primary"}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-bold text-card-foreground">{value}</p>
      </div>
    </div>
  );
}

export function Dashboard({ daysFree, seizuresLast30, currentMedications, chartData }: DashboardProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-2">
        <Shield className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Neurologist Summary</h2>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          icon={CalendarCheck}
          label="Days Seizure-Free"
          value={daysFree === null ? "N/A" : String(daysFree)}
          accent="bg-success/10 text-success"
        />
        <StatCard
          icon={TrendingDown}
          label="Seizures (last 30 days)"
          value={String(seizuresLast30)}
          accent={seizuresLast30 > 0 ? "bg-seizure/10 text-seizure" : "bg-success/10 text-success"}
        />
        <StatCard
          icon={Pill}
          label="Current Medications"
          value={String(currentMedications.length)}
        />
      </div>

      {/* Current meds overview */}
      {currentMedications.length > 0 && (
        <div className="bg-card border rounded-lg p-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Active Medications</h3>
          <div className="flex flex-wrap gap-2">
            {currentMedications.map((m) => (
              <span key={m.id} className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs font-medium px-2.5 py-1 rounded-full">
                <Pill className="h-3 w-3" />
                {m.name} {m.dosage}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="bg-card border rounded-lg p-4">
        <h3 className="text-sm font-medium text-muted-foreground mb-4">Seizure Frequency (12 weeks)</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="hsl(var(--seizure))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--seizure))", r: 3 }}
                name="Seizures"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
