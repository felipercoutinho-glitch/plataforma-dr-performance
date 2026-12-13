"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { setLessonCompleted } from "../../../actions";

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
      className={`flex shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 font-semibold ${optimistic ? "btn-gold" : "border border-gold/70 text-gold-light hover:bg-gold/10"}`}
    >
      {optimistic ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
      {optimistic ? "Aula concluída" : "Marcar como concluída"}
    </button>
  );
}
