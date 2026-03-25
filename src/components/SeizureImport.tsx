import { useRef, useState } from "react";
import { Upload, Download, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeizureNote, SEIZURE_TYPES } from "@/types/epilepsy";

interface SeizureImportProps {
  onImport: (seizures: Omit<SeizureNote, "id">[]) => void;
}

const REQUIRED_HEADERS = ["date", "time", "duration", "type", "triggers", "notes"];

function parseCSV(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  return lines.map((line) => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (const char of line) {
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  });
}

function validateRow(row: string[], index: number): { seizure: Omit<SeizureNote, "id">; error?: string } | { seizure?: undefined; error: string } {
  const [date, time, duration, type, triggers, notes] = row;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { error: `Row ${index + 1}: Invalid date "${date}" — use YYYY-MM-DD` };
  }

  if (!/^\d{2}:\d{2}$/.test(time)) {
    return { error: `Row ${index + 1}: Invalid time "${time}" — use HH:mm` };
  }

  return {
    seizure: { date, time, duration: duration || "", type: type || "", triggers: triggers || "", notes: notes || "" },
  };
}

export function SeizureImport({ onImport }: SeizureImportProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<{ imported: number; errors: string[] } | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const rows = parseCSV(text);
      if (rows.length < 2) {
        setResult({ imported: 0, errors: ["File is empty or has no data rows."] });
        return;
      }

      const headers = rows[0].map((h) => h.toLowerCase().trim());
      const missing = REQUIRED_HEADERS.filter((h) => !headers.includes(h));
      if (missing.length > 0) {
        setResult({ imported: 0, errors: [`Missing headers: ${missing.join(", ")}`] });
        return;
      }

      // Reorder columns based on headers
      const headerMap = REQUIRED_HEADERS.map((h) => headers.indexOf(h));
      const dataRows = rows.slice(1);
      const seizures: Omit<SeizureNote, "id">[] = [];
      const errors: string[] = [];

      for (let i = 0; i < dataRows.length; i++) {
        const reordered = headerMap.map((idx) => dataRows[i][idx] || "");
        const res = validateRow(reordered, i);
        if (res.seizure) {
          seizures.push(res.seizure);
        }
        if (res.error) {
          errors.push(res.error);
        }
      }

      if (seizures.length > 0) {
        onImport(seizures);
      }
      setResult({ imported: seizures.length, errors });
    };
    reader.readAsText(file);
    if (fileRef.current) fileRef.current.value = "";
  };

  const downloadTemplate = () => {
    const csv = `date,time,duration,type,triggers,notes\n2024-01-15,14:30,2 minutes,Tonic-Clonic,Stress,Sample entry`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "seizure_log_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-card border rounded-lg p-4 space-y-3">
      <h3 className="text-sm font-semibold text-card-foreground">Import Seizure Log</h3>
      <p className="text-xs text-muted-foreground">
        Upload a CSV with these headers: <code className="bg-muted px-1 rounded text-xs font-mono">date, time, duration, type, triggers, notes</code>
      </p>
      <p className="text-xs text-muted-foreground">
        Date format: <code className="bg-muted px-1 rounded font-mono">YYYY-MM-DD</code> · Time format: <code className="bg-muted px-1 rounded font-mono">HH:mm</code>
      </p>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={downloadTemplate} className="gap-2">
          <Download className="h-3.5 w-3.5" /> Download Template
        </Button>
        <Button size="sm" onClick={() => fileRef.current?.click()} className="gap-2">
          <Upload className="h-3.5 w-3.5" /> Import CSV
        </Button>
        <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
      </div>

      {result && (
        <div className="space-y-1 pt-2">
          {result.imported > 0 && (
            <p className="text-sm text-green-600 flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4" /> Imported {result.imported} seizure{result.imported !== 1 ? "s" : ""} successfully.
            </p>
          )}
          {result.errors.map((err, i) => (
            <p key={i} className="text-sm text-destructive flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 shrink-0" /> {err}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
