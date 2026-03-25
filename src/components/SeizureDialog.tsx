import { useState } from "react";
import { format } from "date-fns";
import { Plus, Trash2, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { SeizureNote, SEIZURE_TYPES } from "@/types/epilepsy";

interface SeizureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
  seizures: SeizureNote[];
  onAdd: (seizure: Omit<SeizureNote, "id">) => void;
  onDelete: (id: string) => void;
}

export function SeizureDialog({ open, onOpenChange, date, seizures, onAdd, onDelete }: SeizureDialogProps) {
  const [showForm, setShowForm] = useState(false);
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState("");
  const [type, setType] = useState("");
  const [triggers, setTriggers] = useState("");
  const [notes, setNotes] = useState("");

  const resetForm = () => {
    setTime("");
    setDuration("");
    setType("");
    setTriggers("");
    setNotes("");
    setShowForm(false);
  };

  const handleSubmit = () => {
    if (!time || !type) return;
    onAdd({ date, time, duration, type, triggers, notes });
    resetForm();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) resetForm(); onOpenChange(o); }}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-seizure" />
            Seizure Notes — {format(new Date(date + "T00:00:00"), "MMMM d, yyyy")}
          </DialogTitle>
        </DialogHeader>

        {/* Existing seizures */}
        {seizures.length > 0 && (
          <div className="space-y-3">
            {seizures.map((s) => (
              <div key={s.id} className="bg-seizure-light rounded-lg p-3 relative group">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                  onClick={() => onDelete(s.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-2 text-sm font-medium text-card-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {s.time} · {s.type}
                </div>
                {s.duration && <p className="text-xs text-muted-foreground mt-1">Duration: {s.duration}</p>}
                {s.triggers && <p className="text-xs text-muted-foreground">Triggers: {s.triggers}</p>}
                {s.notes && <p className="text-xs text-muted-foreground">Notes: {s.notes}</p>}
              </div>
            ))}
          </div>
        )}

        {!showForm ? (
          <Button onClick={() => setShowForm(true)} variant="outline" className="w-full gap-2">
            <Plus className="h-4 w-4" /> Add Seizure Entry
          </Button>
        ) : (
          <div className="space-y-4 border-t pt-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="seizure-time">Time *</Label>
                <Input id="seizure-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="seizure-duration">Duration</Label>
                <Input id="seizure-duration" placeholder="e.g. 2 minutes" value={duration} onChange={(e) => setDuration(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Type *</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {SEIZURE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="seizure-triggers">Triggers</Label>
              <Input id="seizure-triggers" placeholder="e.g. lack of sleep, stress" value={triggers} onChange={(e) => setTriggers(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="seizure-notes">Notes</Label>
              <Textarea id="seizure-notes" placeholder="Additional observations..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
            </div>
            <DialogFooter className="gap-2">
              <Button variant="ghost" onClick={resetForm}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={!time || !type}>Save Entry</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
