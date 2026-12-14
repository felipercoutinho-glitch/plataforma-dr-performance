import "server-only";
import { demoCourses, demoFolders } from "@/lib/demo-data";
import { withDb } from "./db";

/** Aulas "em breve" aparecem para todos os mentorandos logados (cinza, com cadeado). */
export const COMING_SOON_POLICY = `
drop policy if exists "aulas em breve: logados veem" on public.lessons;
create policy "aulas em breve: logados veem" on public.lessons for select
  using (auth.uid() is not null and published and coming_soon);
`;

/**
 * Cria a estrutura das telas aprovadas: cursos, as 13 aulas (todas "em breve", em preto e branco)
 * e as 8 pastas de materiais (vazias). Não mexe no que já existe.
 */
export async function seedLayout() {
  return withDb(async (db) => {
    await db.query("begin");
    try {
      await db.query(COMING_SOON_POLICY);
      const created = { courses: 0, lessons: 0, folders: 0 };
      for (const [ci, c] of demoCourses.entries()) {
        const exists = await db.query("select 1 from public.courses where slug = $1", [c.slug]);
        if (exists.rowCount) continue;
        const { rows } = await db.query(
          `insert into public.courses (slug, title, subtitle, description, cover_url, featured, badge, published, position)
           values ($1, $2, $3, $4, $5, $6, $7, true, $8) returning id`,
          [c.slug, c.title, c.subtitle, c.description, c.coverUrl, c.featured, c.badge, ci],
        );
        created.courses++;
        if (!c.featured) continue; // nas trilhas as aulas serão cadastradas depois
        for (const [mi, m] of c.modules.entries()) {
          const mod = await db.query("insert into public.modules (course_id, title, position) values ($1, $2, $3) returning id", [rows[0].id, m.title, mi]);
          for (const [li, l] of m.lessons.entries()) {
            await db.query(
              `insert into public.lessons (module_id, title, thumbnail_url, coming_soon, published, position)
               values ($1, $2, $3, true, true, $4)`,
              [mod.rows[0].id, l.title, l.thumbnailUrl, li],
            );
            created.lessons++;
          }
        }
      }
      for (const [fi, f] of demoFolders.entries()) {
        const exists = await db.query("select 1 from public.material_folders where title = $1", [f.title]);
        if (exists.rowCount) continue;
        await db.query("insert into public.material_folders (title, description, icon, position) values ($1, $2, $3, $4)", [f.title, f.description, f.icon, fi]);
        created.folders++;
      }
      await db.query("commit");
      return created;
    } catch (e) {
      await db.query("rollback");
      throw e;
    }
  });
}
