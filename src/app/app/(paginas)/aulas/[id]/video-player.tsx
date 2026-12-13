"use client";

import { useEffect, useRef } from "react";
import { saveLessonPosition } from "../../../actions";

/**
 * Player do Bunny Stream. Usa o protocolo player.js do iframe para salvar
 * onde o mentorado parou (a cada 15 segundos) e marcar a aula como concluída ao final.
 */
export function VideoPlayer({ src, title, lessonId }: { src: string; title: string; lessonId: string }) {
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let lastSaved = 0;
    const send = (method: string, value?: string) =>
      ref.current?.contentWindow?.postMessage(JSON.stringify({ context: "player.js", version: "0.0.11", method, value }), "*");

    function onMessage(e: MessageEvent) {
      if (!String(e.origin).includes("mediadelivery.net")) return;
      let msg: { event?: string; value?: { seconds?: number; duration?: number } };
      try {
        msg = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (msg.event === "ready") {
        send("addEventListener", "timeupdate");
        send("addEventListener", "ended");
      }
      if (msg.event === "timeupdate" && msg.value?.seconds) {
        const s = Math.floor(msg.value.seconds);
        if (s - lastSaved >= 15) {
          lastSaved = s;
          const done = msg.value.duration ? s / msg.value.duration > 0.92 : false;
          void saveLessonPosition(lessonId, s, done);
        }
      }
      if (msg.event === "ended") void saveLessonPosition(lessonId, lastSaved, true);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [lessonId]);

  return (
    <iframe
      ref={ref}
      src={src}
      title={title}
      className="h-full w-full border-0"
      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
    />
  );
}
