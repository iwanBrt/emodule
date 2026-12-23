"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleProgressAction } from "@/lib/progress/actions";

interface ProgressToggleProps {
  itemSlug: string;
  initialCompleted: boolean;
  revalidateTarget: string;
  label?: string;
}

export function ProgressToggle({
  itemSlug,
  initialCompleted,
  revalidateTarget,
  label = "Tandai selesai dipelajari",
}: ProgressToggleProps) {
  const [completed, setCompleted] = useState(initialCompleted);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    const nextValue = !completed;
    setCompleted(nextValue);
    startTransition(async () => {
      const res = await toggleProgressAction(
        itemSlug,
        nextValue,
        revalidateTarget
      );
      if (!res.ok) {
        setCompleted(!nextValue);
        toast.error(res.error ?? "Gagal menyimpan progres belajar.");
        return;
      }
      toast.success(
        nextValue ? "Bagian ditandai selesai." : "Status selesai dibatalkan."
      );
    });
  };

  return (
    <Button
      type="button"
      variant={completed ? "outline" : "default"}
      size="lg"
      disabled={isPending}
      onClick={handleToggle}
      className={`h-10 gap-2 rounded-xl px-4 text-sm font-semibold ${
        completed
          ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900"
          : "shadow-sm shadow-primary/25"
      }`}
    >
      {completed ? (
        <CheckCircle2 className="size-4 text-emerald-600" />
      ) : (
        <Circle className="size-4" />
      )}
      {isPending
        ? "Menyimpan..."
        : completed
          ? "Selesai Dipelajari"
          : label}
    </Button>
  );
}
