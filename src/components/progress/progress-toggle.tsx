"use client";

import { useState, useTransition } from "react";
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
      variant={completed ? "secondary" : "default"}
      size="lg"
      disabled={isPending}
      onClick={handleToggle}
      className="h-10 px-4 text-sm font-medium"
    >
      {isPending
        ? "Menyimpan..."
        : completed
          ? "Selesai Dipelajari ✓"
          : label}
    </Button>
  );
}
