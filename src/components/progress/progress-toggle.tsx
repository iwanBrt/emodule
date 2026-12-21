"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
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
  label = "Tandai bagian ini selesai dipelajari",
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
        nextValue
          ? "Progres belajar disimpan sebagai selesai."
          : "Status selesai dibatalkan."
      );
    });
  };

  return (
    <Button
      type="button"
      variant={completed ? "secondary" : "default"}
      size="lg"
      disabled={isPending}
      onClick={handleToggle}
      className="h-11 gap-2 px-4 text-sm font-medium sm:text-base"
    >
      {isPending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : completed ? (
        <CheckCircle2 className="size-4 text-primary" />
      ) : (
        <Circle className="size-4" />
      )}
      <span>{completed ? "Sudah Dipelajari" : label}</span>
    </Button>
  );
}
