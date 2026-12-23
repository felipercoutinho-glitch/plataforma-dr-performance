import type { Metadata } from "next";
import { AdminTitle, btnDanger, btnPrimary, btnSecondary, Card, Field, inputCls, Notice } from "@/components/admin-ui";
import { getAdminCourse, listAdminCourses, listAdminEvents } from "@/lib/admin-data";
import { formatDateTime, formatMinutes } from "@/lib/format";
import { createEvent, deleteEvent, setEventRecording } from "../actions";

export const metadata: Metadata = { title: "Agenda" };

export default async function AdminAgenda({ searchParams }: PageProps<"/admin/agenda">) {
  const [events, courses] = await Promise.all([listAdminEvents(), listAdminCourses()]);
  const details = await Promise.all(courses.map((c) => getAdminCourse(c.id)));
  const lessons = details.flatMap((c) => (c ? c.modules.flatMap((m) => m.lessons.map((l) => ({ id: l.id, label: `${c.title} · ${l.title}` }))) : []));

  return (
    <div className="space-y-6">
      <AdminTitle title="Agenda de encontros" subtitle="Encontros ao vivo, link do Teams e gravações." />
      <Notice searchParams={searchParams} />

      <Card title="Novo encontro">
        <form action={createEvent} className="space-y-4">
          <Field label="Nome do encontro">
            <input name="title" required placeholder="Ex.: Mentoria em grupo · Encontro 3" className={inputCls} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Data">
              <input name="date" type="date" required className={inputCls} />
            </Field>
            <Field label="Horário (Brasília)">
              <input name="time" type="time" required className={inputCls} />
            </Field>
            <Field label="Duração (min)">
              <input name="duration_minutes" type="number" min={15} step={15} defaultValue={60} className={inputCls} />
            </Field>
          </div>
          <Field label="Link da reunião no Teams">
            <input name="meeting_url" type="url" placeholder="https://teams.microsoft.com/..." className={inputCls} />
          </Field>
          <Field label="Quem vê" hint="Escolha um curso para mostrar só a quem tem acesso a ele.">
            <select name="course_id" className={inputCls}>
              <option value="">Todos os mentorandos</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </Field>
          <Field label="Descrição (opcional)">
            <textarea name="description" rows={2} className={inputCls} />
          </Field>
          <button className={btnPrimary}>Criar encontro</button>
        </form>
      </Card>

      <Card title="Encontros">
        {events.length === 0 && <p className="text-sm text-muted">Nenhum encontro cadastrado.</p>}
        <ul className="divide-y divide-white/8 -my-3">
          {events.map((e) => (
            <li key={e.id} className="py-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium text-gold-light">{formatDateTime(e.startsAt)} · {formatMinutes(e.durationMinutes)}</p>
                  <p className="font-medium">{e.title}</p>
                </div>
                <form action={deleteEvent.bind(null, e.id)}>
                  <button className={btnDanger}>Excluir</button>
                </form>
              </div>
              <form action={setEventRecording.bind(null, e.id)} className="flex flex-col sm:flex-row gap-2 text-sm">
                <select name="recording_lesson_id" defaultValue={e.recordingLessonId ?? ""} className={inputCls}>
                  <option value="">Gravação: ainda não disponível</option>
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>Gravação: {l.label}</option>
                  ))}
                </select>
                <button className={btnSecondary}>Salvar</button>
              </form>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
