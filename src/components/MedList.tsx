import { useState } from "react";
import { format } from "date-fns";
import { Plus, Pencil, Trash2, Pill, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Medication, FREQUENCY_OPTIONS } from "@/types/epilepsy";

interface MedListProps {
  currentMedications: Medication[];
  historicalMedications: Medication[];
  onAdd: (med: Omit<Medication, "id">) => void;
  onUpdate: (id: string, data: Partial<Medication>) => void;
  onDelete: (id: string) => void;
}

function MedCard({ med, onEdit, onDelete }: { med: Medication; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="bg-card border rounded-lg p-4 group animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h4 className="font-semibold text-card-foreground flex items-center gap-2">
            <Pill className="h-4 w-4 text-primary" />
            {med.name}
          </h4>
          <p className="text-sm text-muted-foreground mt-1">
            {med.dosage} · {FREQUENCY_OPTIONS.find((f) => f.value === med.frequency)?.label || med.frequency}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Started: {format(new Date(med.startDate + "T00:00:00"), "MMM d, yyyy")}
            {med.endDate && ` · Ended: ${format(new Date(med.endDate + "T00:00:00"), "MMM d, yyyy")}`}
          </p>
          {med.sideEffects && (
            <p className="text-xs text-muted-foreground mt-1 italic">Side effects: {med.sideEffects}</p>
          )}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={onDelete}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function MedList({ currentMedications, historicalMedications, onAdd, onUpdate, onDelete }: MedListProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Medication | null>(null);

  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState("");
  const [sideEffects, setSideEffects] = useState("");

  const resetForm = () => {
    setName(""); setDosage(""); setFrequency(""); setStartDate(format(new Date(), "yyyy-MM-dd")); setEndDate(""); setSideEffects("");
    setEditing(null);
    setDialogOpen(false);
  };

  const openEdit = (med: Medication) => {
    setEditing(med);
    setName(med.name);
    setDosage(med.dosage);
    setFrequency(med.frequency);
    setStartDate(med.startDate);
    setEndDate(med.endDate || "");
    setSideEffects(med.sideEffects);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!name || !dosage || !frequency || !startDate) return;
    const data = { name, dosage, frequency, startDate, endDate: endDate || undefined, sideEffects };
    if (editing) {
      onUpdate(editing.id, data);
    } else {
      onAdd(data);
    }
    resetForm();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Pill className="h-5 w-5 text-primary" />
          Medications
        </h2>
        <Button size="sm" onClick={() => { resetForm(); setDialogOpen(true); }} className="gap-1">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>

      {/* Current */}
      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Current Medications</h3>
        {currentMedications.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No current medications recorded.</p>
        ) : (
          <div className="space-y-2">
            {currentMedications.map((med) => (
              <MedCard key={med.id} med={med} onEdit={() => openEdit(med)} onDelete={() => onDelete(med.id)} />
            ))}
          </div>
        )}
      </div>

      {/* Historical */}
      {historicalMedications.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-1">
            <Archive className="h-3.5 w-3.5" /> Historical Medications
          </h3>
          <div className="space-y-2 opacity-75">
            {historicalMedications.map((med) => (
              <MedCard key={med.id} med={med} onEdit={() => openEdit(med)} onDelete={() => onDelete(med.id)} />
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) resetForm(); setDialogOpen(o); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Medication" : "Add Medication"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="med-name">Drug Name *</Label>
              <Input id="med-name" placeholder="e.g. Levetiracetam" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="med-dosage">Dosage *</Label>
                <Input id="med-dosage" placeholder="e.g. 500mg" value={dosage} onChange={(e) => setDosage(e.target.value)} />
              </div>
              <div>
                <Label>Frequency *</Label>
                <Select value={frequency} onValueChange={setFrequency}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {FREQUENCY_OPTIONS.map((f) => (
                      <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="med-start">Start Date *</Label>
                <Input id="med-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="med-end">End Date</Label>
                <Input id="med-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
            <div>
              <Label htmlFor="med-side">Side Effects</Label>
              <Textarea id="med-side" placeholder="Any observed side effects..." value={sideEffects} onChange={(e) => setSideEffects(e.target.value)} rows={2} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={resetForm}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={!name || !dosage || !frequency || !startDate}>
              {editing ? "Update" : "Add"} Medication
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
