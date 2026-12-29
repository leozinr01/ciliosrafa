# Rafaella Fagundes · Cílios & Sobrancelhas

Site + sistema de agendamento (React + Vite + Supabase).

## O que tem
- **Site vitrine** com hero, galeria de trabalhos (fotos/vídeos) e serviços.
- **Cadastro / login** de clientes (Supabase Auth).
- **Agendamento online**: cliente escolhe serviço, dia e horário (horários livres calculados automaticamente).
- **Meus horários**: cliente vê e cancela seus agendamentos.
- **Painel da Rafaella** (admin): agenda da semana por dia, com cliente, WhatsApp, status e faturamento previsto.

## Rodar localmente
```bash
npm install
npm run dev
```
Abre em http://localhost:5173

## ⚠️ Passo obrigatório: criar as tabelas no banco
1. Acesse o **SQL Editor** do seu projeto Supabase:
   https://supabase.com/dashboard/project/hprymbaanshgtxtyjexz/sql/new
2. Abra o arquivo [`db/schema.sql`](db/schema.sql), **copie tudo** e cole no editor.
3. Clique em **RUN**. Isso cria as tabelas, segurança (RLS) e os serviços/horários iniciais.

## Tornar a Rafaella admin
1. Ela se cadastra normalmente pelo site com o e-mail dela.
2. No SQL Editor, rode (troque o e-mail):
```sql
update public.profiles set role = 'admin'
  where id = (select id from auth.users where email = 'email-da-rafaella@exemplo.com');
```
3. Pronto — aparece o menu **Painel**.

## Galeria (fotos/vídeos do Instagram)
A galeria lê a tabela `gallery`. Para adicionar um trabalho, rode no SQL Editor:
```sql
insert into public.gallery (title, media_url, media_type, sort_order) values
  ('Volume Egípcio', 'https://url-do-video.mp4', 'video', 1),
  ('Antes e depois',  'https://url-da-foto.jpg', 'image', 2);
```
> Dica: suba os arquivos no **Storage** do Supabase (bucket público) e use a URL pública aqui.

## Segurança das chaves
- `.env` usa só a chave **publishable** (pública, pode ir no frontend).
- A chave **secret** (`sb_secret_...`) NÃO está no código. Ela foi exposta no chat —
  recomendo **revogar e gerar uma nova** em Settings → API Keys do Supabase.

## Configuração do Supabase Auth
Em Authentication → Providers → Email, para testes é mais rápido **desligar "Confirm email"**
(assim o cliente entra na hora após o cadastro). Em produção, deixe a confirmação ligada.
