-- Painel de gestão da mentoria (leads, agenda, mentorandos, financeiro, contratos, metas)
-- Só acrescenta estruturas novas: pode rodar mais de uma vez sem apagar nada.

create sequence if not exists public.gestao_seq;

-- Cada registro do painel é um documento: "pessoas/abc", "agenda/xyz", "fin/c-abc"...
create table if not exists public.gestao_docs (
  path text primary key check (path ~ '^(pessoas|agenda|registros|fin|plano|contratos|conteudo|transcricoes)/[A-Za-z0-9_-]{1,128}(/partes/[0-9]{1,4})?$'),
  colecao text generated always as (split_part(path, '/', 1)) stored,
  data jsonb not null,
  excluido boolean not null default false,
  seq bigint not null default nextval('public.gestao_seq'),
  atualizado_por uuid,
  atualizado_em timestamptz not null default now()
);
create index if not exists gestao_docs_seq on public.gestao_docs (seq);

-- Quem salvou o quê, com a versão anterior. Só recebe linhas novas: ninguém edita nem apaga.
create table if not exists public.gestao_historico (
  id bigint generated always as identity primary key,
  origem text unique,                    -- id no painel antigo (evita repetir na importação)
  em timestamptz not null default now(),
  autor uuid,
  sigla text not null default '',
  acao text not null default '',
  path text not null,
  resumo text not null default '',
  antes jsonb,
  tem_antes boolean generated always as (antes is not null) stored
);

-- Responsável pelo painel: o administrador mais antigo (primeiro acesso).
create or replace function public.gestao_dono()
returns uuid language sql stable security definer set search_path = ''
as $$ select id from public.profiles where role = 'admin' order by created_at, id limit 1 $$;

-- Sigla mostrada ao lado de cada gravação: F (Dr. Felipe), M (Dr. Moisés) ou as iniciais.
create or replace function public.gestao_sigla(p_id uuid)
returns text language sql stable security definer set search_path = ''
as $$
  select case
    when p.id = public.gestao_dono() then 'F'
    when p.full_name ~* '\mmois[eé]s\M' then 'M'
    else upper(left(split_part(n.nome, ' ', 1), 1) || left(split_part(n.nome, ' ', 2) || 'x', 1))
  end
  from public.profiles p
  cross join lateral (select btrim(regexp_replace(coalesce(p.full_name, p.email, 'Admin'), '^dra?\.?\s+', '', 'i')) as nome) n
  where p.id = p_id
$$;

create or replace function public.gestao_marca_seq()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.seq := nextval('public.gestao_seq');
  return new;
end;
$$;
drop trigger if exists gestao_docs_seq on public.gestao_docs;
create trigger gestao_docs_seq before update on public.gestao_docs
  for each row execute function public.gestao_marca_seq();

-- Salva o documento e o histórico juntos: ou grava os dois, ou nenhum.
-- O autor vem do login, nunca do navegador.
create or replace function public.gestao_salvar(p_path text, p_data jsonb, p_acao text default null, p_resumo text default '')
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_sigla text;
  v_antes jsonb;
  v_base jsonb;
  v_agora text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_data jsonb := p_data;
begin
  if not public.is_admin() then raise exception 'sem_permissao' using errcode = '42501'; end if;
  if jsonb_typeof(p_data) is distinct from 'object' then raise exception 'dados_invalidos' using errcode = '22023'; end if;
  if split_part(p_path, '/', 1) = 'conteudo' and v_uid <> public.gestao_dono() then
    raise exception 'so_o_responsavel' using errcode = '42501';
  end if;
  -- Uma gravação por vez: assim a numeração (seq) segue a ordem real e ninguém perde uma mudança.
  perform pg_advisory_xact_lock(hashtext('gestao'));
  v_sigla := public.gestao_sigla(v_uid);
  select d.data into v_antes from public.gestao_docs d where d.path = p_path and not d.excluido for update;
  -- Restaurando algo excluído: mantém quem criou o registro.
  v_base := coalesce(v_antes, (select h.antes from public.gestao_historico h where h.path = p_path and h.acao = 'Excluído' order by h.id desc limit 1));
  if p_path !~ '/partes/' then
    v_data := v_data || jsonb_build_object(
      'atualizadoPor', v_uid, 'atualizadoEm', v_agora, 'atualizadoSigla', v_sigla,
      'criadoPor', coalesce(v_base -> 'criadoPor', to_jsonb(v_uid)),
      'criadoEm', coalesce(v_base -> 'criadoEm', to_jsonb(v_agora)),
      'criadoSigla', coalesce(v_base -> 'criadoSigla', to_jsonb(v_sigla)));
  end if;
  insert into public.gestao_docs (path, data, atualizado_por) values (p_path, v_data, v_uid)
  on conflict (path) do update set data = excluded.data, excluido = false, atualizado_por = v_uid, atualizado_em = now();
  if p_acao is not null then
    insert into public.gestao_historico (autor, sigla, acao, path, resumo, antes)
    values (v_uid, v_sigla, left(p_acao, 300), p_path, left(coalesce(p_resumo, ''), 500), v_antes);
  end if;
  return v_data;
end;
$$;

-- Exclusão: só o responsável. O documento fica marcado e a versão anterior vai para o histórico.
create or replace function public.gestao_excluir(p_path text, p_resumo text default '')
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_antes jsonb;
begin
  if not public.is_admin() then raise exception 'sem_permissao' using errcode = '42501'; end if;
  -- A transcrição é reescrita em partes quando a ata é corrigida; isso qualquer sócio pode fazer.
  if v_uid <> public.gestao_dono() and p_path !~ '^transcricoes/' then
    raise exception 'so_o_responsavel' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtext('gestao'));
  select d.data into v_antes from public.gestao_docs d where d.path = p_path and not d.excluido for update;
  if v_antes is null then return; end if;
  update public.gestao_docs set data = '{}'::jsonb, excluido = true, atualizado_por = v_uid, atualizado_em = now() where path = p_path;
  insert into public.gestao_historico (autor, sigla, acao, path, resumo, antes)
  values (v_uid, public.gestao_sigla(v_uid), 'Excluído', p_path, left(coalesce(p_resumo, ''), 500), v_antes);
end;
$$;

-- Anotação no histórico para uma ação que mexeu em vários registros (ex.: agenda fixa do ano).
create or replace function public.gestao_anotar(p_path text, p_acao text, p_resumo text default '')
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'sem_permissao' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('gestao'));
  insert into public.gestao_historico (autor, sigla, acao, path, resumo)
  values (auth.uid(), public.gestao_sigla(auth.uid()), left(p_acao, 300), left(p_path, 200), left(coalesce(p_resumo, ''), 500));
end;
$$;

-- Importação do painel antigo: só acrescenta o que ainda não existe aqui.
create or replace function public.gestao_importar(p_docs jsonb, p_historico jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_docs int;
  v_hist int;
begin
  if not public.is_admin() or v_uid <> public.gestao_dono() then
    raise exception 'so_o_responsavel' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtext('gestao'));
  insert into public.gestao_docs (path, data, atualizado_por)
  select x ->> 'path', x -> 'data', v_uid from jsonb_array_elements(coalesce(p_docs, '[]'::jsonb)) x
  on conflict (path) do nothing;
  get diagnostics v_docs = row_count;
  insert into public.gestao_historico (origem, em, autor, sigla, acao, path, resumo, antes)
  select x ->> 'origem', (x ->> 'em')::timestamptz, v_uid, coalesce(x ->> 'sigla', ''), coalesce(x ->> 'acao', ''),
         coalesce(x ->> 'path', ''), coalesce(x ->> 'resumo', ''), nullif(x -> 'antes', 'null'::jsonb)
  from jsonb_array_elements(coalesce(p_historico, '[]'::jsonb)) x
  order by x ->> 'em'
  on conflict (origem) do nothing;
  get diagnostics v_hist = row_count;
  return jsonb_build_object('docs', v_docs, 'historico', v_hist);
end;
$$;

-- Segurança: só administradores leem; toda gravação passa pelas funções acima.
alter table public.gestao_docs enable row level security;
alter table public.gestao_historico enable row level security;
drop policy if exists "gestão: admin lê" on public.gestao_docs;
create policy "gestão: admin lê" on public.gestao_docs for select using ((select public.is_admin()));
drop policy if exists "gestão histórico: admin lê" on public.gestao_historico;
create policy "gestão histórico: admin lê" on public.gestao_historico for select using ((select public.is_admin()));

revoke all on public.gestao_docs, public.gestao_historico from anon, authenticated;
grant select on public.gestao_docs, public.gestao_historico to authenticated;
revoke all on sequence public.gestao_seq from anon, authenticated;
revoke all on function public.gestao_dono(), public.gestao_sigla(uuid), public.gestao_salvar(text, jsonb, text, text),
  public.gestao_excluir(text, text), public.gestao_anotar(text, text, text), public.gestao_importar(jsonb, jsonb) from public, anon;
grant execute on function public.gestao_dono(), public.gestao_sigla(uuid), public.gestao_salvar(text, jsonb, text, text),
  public.gestao_excluir(text, text), public.gestao_anotar(text, text, text), public.gestao_importar(jsonb, jsonb) to authenticated;

-- Arquivos do painel (comprovantes, contratos, fotos): privados, abertos por link temporário.
insert into storage.buckets (id, name, public) values ('gestao', 'gestao', false) on conflict (id) do nothing;
drop policy if exists "gestão arquivos: admin lê" on storage.objects;
create policy "gestão arquivos: admin lê" on storage.objects for select
  using (bucket_id = 'gestao' and (select public.is_admin()));
drop policy if exists "gestão arquivos: admin envia" on storage.objects;
create policy "gestão arquivos: admin envia" on storage.objects for insert
  with check (bucket_id = 'gestao' and (select public.is_admin()));

notify pgrst, 'reload schema';
