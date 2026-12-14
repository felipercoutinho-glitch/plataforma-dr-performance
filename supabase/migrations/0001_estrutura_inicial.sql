-- Estrutura inicial da plataforma Dr. Performance Mentoring
-- Rodar no Supabase: SQL Editor > colar este arquivo > Run

-- Perfis (1 por usuário do Supabase Auth)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  role text not null default 'mentee' check (role in ('mentee', 'admin')),
  blocked boolean not null default false,
  created_at timestamptz not null default now()
);

-- Cria o perfil automaticamente quando alguém se cadastra
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)), new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Cursos, módulos e aulas
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  subtitle text,                         -- linha de apoio no card (ex.: "da Clínica")
  cover_url text,                        -- imagem do card
  featured boolean not null default false, -- aparece em "Cursos e Módulos em Destaque"
  badge text,                            -- selo do destaque (ex.: "NOVO CURSO")
  published boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  position int not null default 0
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  title text not null,
  description text,
  bunny_video_id text,          -- id do vídeo no Bunny Stream
  thumbnail_url text,           -- imagem da aula na grade "Minhas Aulas"
  coming_soon boolean not null default false, -- aparece com cadeado e "Em breve"
  duration_minutes int,
  materials jsonb not null default '[]'::jsonb,  -- [{ "name": "...", "url": "..." }]
  position int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

-- Matrículas: quem tem acesso a qual curso (liberado pelo administrador)
create table public.enrollments (
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'canceled', 'expired')),
  expires_at timestamptz,
  source text not null default 'manual',
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create function public.has_course_access(p_course_id uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.enrollments e
    where e.user_id = auth.uid()
      and e.course_id = p_course_id
      and e.status = 'active'
      and (e.expires_at is null or e.expires_at > now())
  );
$$;

-- Progresso por aula
create table public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz,
  last_position_seconds int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- Agenda: encontros ao vivo (Teams/Zoom/Meet)
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz not null,
  duration_minutes int not null default 60,
  meeting_url text,
  recording_lesson_id uuid references public.lessons (id) on delete set null,
  course_id uuid references public.courses (id) on delete cascade,  -- null = todos os mentorandos
  created_at timestamptz not null default now()
);

-- Comunidade: avisos e comentários nas aulas
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles (id) on delete set null,
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

-- Materiais: pastas e arquivos para baixar (contratos, modelos, planilhas)
create table public.material_folders (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  icon text not null default 'file',   -- nome do ícone mostrado na pasta
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.material_files (
  id uuid primary key default gen_random_uuid(),
  folder_id uuid not null references public.material_folders (id) on delete cascade,
  name text not null,
  storage_path text,                   -- arquivo no Supabase Storage (bucket "materiais")
  external_url text,                   -- ou um link externo (Google Drive etc.)
  size_bytes bigint,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create index on public.modules (course_id, position);
create index on public.material_files (folder_id, position);
create index on public.lessons (module_id, position);
create index on public.events (starts_at);
create index on public.comments (lesson_id, created_at);

-- Segurança (RLS): cada um só vê o que pode
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.events enable row level security;
alter table public.announcements enable row level security;
alter table public.comments enable row level security;
alter table public.material_folders enable row level security;
alter table public.material_files enable row level security;

create policy "perfil: dono ou admin lê" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy "perfil: dono atualiza nome" on public.profiles for update
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and blocked = (select p.blocked from public.profiles p where p.id = auth.uid())
  );
create policy "perfil: admin gerencia" on public.profiles for all
  using (public.is_admin()) with check (public.is_admin());

-- Catálogo visível para quem está logado; conteúdo das aulas só com acesso
create policy "cursos: logado vê publicados" on public.courses for select
  using (auth.uid() is not null and (published or public.is_admin()));
create policy "cursos: admin gerencia" on public.courses for all
  using (public.is_admin()) with check (public.is_admin());

create policy "módulos: logado vê" on public.modules for select
  using (auth.uid() is not null);
create policy "módulos: admin gerencia" on public.modules for all
  using (public.is_admin()) with check (public.is_admin());

create policy "aulas: quem tem acesso ao curso" on public.lessons for select
  using (
    (published or public.is_admin())
    and public.has_course_access((select m.course_id from public.modules m where m.id = module_id))
  );
create policy "aulas: admin gerencia" on public.lessons for all
  using (public.is_admin()) with check (public.is_admin());

create policy "matrículas: dono ou admin lê" on public.enrollments for select
  using (user_id = auth.uid() or public.is_admin());
create policy "matrículas: admin gerencia" on public.enrollments for all
  using (public.is_admin()) with check (public.is_admin());

create policy "progresso: dono lê e grava" on public.lesson_progress for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "progresso: admin lê" on public.lesson_progress for select
  using (public.is_admin());

create policy "agenda: logado vê" on public.events for select
  using (auth.uid() is not null and (course_id is null or public.has_course_access(course_id)));
create policy "agenda: admin gerencia" on public.events for all
  using (public.is_admin()) with check (public.is_admin());

create policy "avisos: logado vê" on public.announcements for select
  using (auth.uid() is not null);
create policy "avisos: admin gerencia" on public.announcements for all
  using (public.is_admin()) with check (public.is_admin());

create policy "comentários: quem vê a aula lê" on public.comments for select
  using (exists (select 1 from public.lessons l where l.id = lesson_id));
create policy "comentários: autor cria" on public.comments for insert
  with check (author_id = auth.uid() and exists (select 1 from public.lessons l where l.id = lesson_id));
create policy "comentários: autor ou admin apaga" on public.comments for delete
  using (author_id = auth.uid() or public.is_admin());

-- Materiais: qualquer mentorando com acesso ativo a algum curso pode ver e baixar
create function public.has_any_access()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.enrollments e
    where e.user_id = auth.uid() and e.status = 'active' and (e.expires_at is null or e.expires_at > now())
  );
$$;

create policy "pastas: mentorando ativo vê" on public.material_folders for select using (public.has_any_access());
create policy "pastas: admin gerencia" on public.material_folders for all using (public.is_admin()) with check (public.is_admin());
create policy "arquivos: mentorando ativo vê" on public.material_files for select using (public.has_any_access());
create policy "arquivos: admin gerencia" on public.material_files for all using (public.is_admin()) with check (public.is_admin());

-- Armazenamento dos arquivos (privado; download por link temporário)
insert into storage.buckets (id, name, public) values ('materiais', 'materiais', false)
on conflict (id) do nothing;

create policy "materiais: mentorando ativo baixa" on storage.objects for select
  using (bucket_id = 'materiais' and public.has_any_access());
create policy "materiais: admin envia" on storage.objects for insert
  with check (bucket_id = 'materiais' and public.is_admin());
create policy "materiais: admin apaga" on storage.objects for delete
  using (bucket_id = 'materiais' and public.is_admin());

-- Imagens das capas e das aulas (públicas, só o admin envia)
insert into storage.buckets (id, name, public) values ('imagens', 'imagens', true)
on conflict (id) do nothing;

create policy "imagens: admin envia" on storage.objects for insert
  with check (bucket_id = 'imagens' and public.is_admin());
create policy "imagens: admin apaga" on storage.objects for delete
  using (bucket_id = 'imagens' and public.is_admin());

-- Aulas "em breve" aparecem para todos os logados (cinza, com cadeado)
create policy "aulas em breve: logados veem" on public.lessons for select
  using (auth.uid() is not null and published and coming_soon);
