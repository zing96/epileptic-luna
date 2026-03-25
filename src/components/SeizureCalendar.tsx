import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameMonth, isToday } from "date-fns";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SeizureCalendarProps {
  seizureDates: Set<string>;
  onDateClick: (date: string) => void;
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function SeizureCalendar({ seizureDates, onDateClick, currentMonth, onMonthChange }: SeizureCalendarProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = getDay(monthStart);

  return (
    <div className="bg-card rounded-lg border p-4 md:p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="icon" onClick={() => onMonthChange(subMonths(currentMonth, 1))}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-lg font-semibold text-card-foreground">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
        <Button variant="ghost" size="icon" onClick={() => onMonthChange(addMonths(currentMonth, 1))}>
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-muted-foreground py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: startDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const hasSeizure = seizureDates.has(dateStr);
          const today = isToday(day);

          return (
            <button
              key={dateStr}
              onClick={() => onDateClick(dateStr)}
              className={cn(
                "relative flex flex-col items-center justify-center rounded-lg p-2 h-12 md:h-14 text-sm transition-colors",
                "hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring",
                today && "ring-2 ring-primary font-bold",
                hasSeizure && "bg-seizure-light"
              )}
            >
              <span className={cn("text-card-foreground", today && "text-primary")}>
                {format(day, "d")}
              </span>
              {hasSeizure && (
                <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-seizure" />
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-muted-foreground flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-seizure inline-block" />
        Days with seizure activity — click any day to log
      </p>
    </div>
  );
}
