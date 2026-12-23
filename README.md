# Plataforma Dr. Performance Mentoring

Área de membros da mentoria: aulas em vídeo, documentos, progresso, agenda de encontros, avisos e app instalável no celular (PWA).

Não há venda na plataforma: os mentorandos são captados e pagam por fora. O administrador cadastra cada mentorando com e-mail e senha no painel (`/admin`) e escolhe quais cursos ele pode ver.

## Tecnologias

- **Next.js** (site e app) hospedado na **Vercel**
- **Supabase** (banco de dados, login e segurança)
- **Bunny Stream** (vídeos das aulas, com link protegido)

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # opcional: sem as chaves, roda em modo demonstração
npm run dev
```

Abra http://localhost:3000.

## Modo demonstração

Sem `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, a plataforma mostra dados de exemplo e não pede login. Serve para ver as telas antes de o banco estar pronto.

## Ligar o banco de dados (Supabase)

1. Crie um projeto no Supabase (região São Paulo).
2. No **SQL Editor**, rode `supabase/migrations/0001_estrutura_inicial.sql`.
3. Em **Project Settings > API**, copie a URL e a chave *publishable* para `.env.local` (e para as variáveis de ambiente da Vercel).
4. Em **Authentication > URL Configuration**, coloque o endereço do site em *Site URL* e `https://SEU-DOMINIO/auth/callback` em *Redirect URLs*.
5. Para virar administrador: na tabela `profiles`, mude o seu `role` para `admin`.

## Estrutura

| Pasta | O que tem |
| --- | --- |
| `src/app/page.tsx` | Página inicial pública |
| `src/app/entrar` | Login (link por e-mail ou senha) |
| `src/app/app/(home)` | Início, com menu lateral (computador), barra de ícones (tablet) e barra inferior (celular) |
| `src/app/app/(paginas)` | Minhas Aulas, Materiais, aula, cursos, agenda, comunidade e conta, com menu superior (tablet e computador) e barra inferior (celular) |
| `src/app/admin` | Painel: visão geral com indicadores, cursos, aulas, mentorandos (login, senha, vencimento), materiais, agenda e avisos |
| `public/img` | Logo, foto dos mentores, capas e imagens das aulas (recortes das telas aprovadas) |
| `src/lib/data.ts` | Leitura de dados (Supabase ou dados de exemplo) |
| `src/lib/bunny.ts` | Player do Bunny Stream com link assinado |
| `supabase/migrations` | Estrutura do banco e regras de segurança |

## Fluxo das gravações do Teams

1. A aula ao vivo é gravada no Microsoft Teams.
2. Baixe o MP4 da gravação logo depois da aula (o Teams pode apagar gravações antigas).
3. Envie o vídeo para a biblioteca no Bunny Stream e cole o ID do vídeo na aula (painel do administrador — próxima etapa).
