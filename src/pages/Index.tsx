import { useState } from "react";
import { CalendarDays, Pill, LayoutDashboard, FileText, Brain, LogOut } from "lucide-react";
import { useEpilepsyData } from "@/hooks/useEpilepsyData";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { SeizureCalendar } from "@/components/SeizureCalendar";
import { SeizureImport } from "@/components/SeizureImport";
import { SeizureDialog } from "@/components/SeizureDialog";
import { MedList } from "@/components/MedList";
import { Dashboard } from "@/components/Dashboard";
import { ReportView } from "@/components/ReportView";
import { cn } from "@/lib/utils";


type Tab = "calendar" | "medications" | "dashboard" | "report";

const TABS: { id: Tab; label: string; icon: any }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "medications", label: "Medications", icon: Pill },
  { id: "report", label: "Report", icon: FileText },
];

const Index = () => {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const data = useEpilepsyData();
  const { user, signOut } = useAuth();

  const seizureDates = data.getSeizureDatesForMonth(
    currentMonth.getFullYear(),
    currentMonth.getMonth()
  );

  const handleDateClick = (date: string) => {
    setSelectedDate(date);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-30 no-print">
        <div className="container max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <Brain className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-card-foreground leading-tight">Epilepsy Journal</h1>
              <p className="text-xs text-muted-foreground truncate">{user?.email ?? "Track, manage, and share"}</p>
            </div>
            <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-1.5" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

        </div>
      </header>

      {/* Tab navigation */}
      <nav className="bg-card border-b sticky top-[73px] z-20 no-print">
        <div className="container max-w-4xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                  activeTab === id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="container max-w-4xl mx-auto px-4 py-6">
        {activeTab === "dashboard" && (
          <Dashboard
            daysFree={data.stats.daysFree}
            seizuresLast30={data.stats.seizuresLast30}
            currentMedications={data.currentMedications}
            chartData={data.chartData}
          />
        )}

        {activeTab === "calendar" && (
          <div className="space-y-4">
            <SeizureCalendar
              seizureDates={seizureDates}
              onDateClick={handleDateClick}
              currentMonth={currentMonth}
              onMonthChange={setCurrentMonth}
            />
            <SeizureImport onImport={data.importSeizures} />
          </div>
        )}

        {activeTab === "medications" && (
          <MedList
            currentMedications={data.currentMedications}
            historicalMedications={data.historicalMedications}
            onAdd={data.addMedication}
            onUpdate={data.updateMedication}
            onDelete={data.deleteMedication}
          />
        )}

        {activeTab === "report" && (
          <ReportView
            seizures={data.seizures}
            currentMedications={data.currentMedications}
            historicalMedications={data.historicalMedications}
            daysFree={data.stats.daysFree}
            seizuresLast30={data.stats.seizuresLast30}
          />
        )}
      </main>

      {/* Seizure Dialog */}
      {selectedDate && (
        <SeizureDialog
          open={!!selectedDate}
          onOpenChange={(open) => { if (!open) setSelectedDate(null); }}
          date={selectedDate}
          seizures={data.getSeizuresForDate(selectedDate)}
          onAdd={data.addSeizure}
          onDelete={data.deleteSeizure}
        />
      )}
    </div>
  );
};

export default Index;
