"use client";

import { useOptimistic, useTransition } from "react";
import { setLessonCompleted } from "../../actions";

export function CompleteButton({ lessonId, completed }: { lessonId: string; completed: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(completed);
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!optimistic);
          await setLessonCompleted(lessonId, !optimistic);
        })
      }
      className={`rounded-lg px-4 py-2.5 text-sm font-semibold border ${optimistic ? "bg-accent border-accent text-brand-strong" : "bg-surface border-border hover:border-brand/40"}`}
    >
      {optimistic ? "✓ Aula concluída" : "Marcar como concluída"}
    </button>
  );
}
