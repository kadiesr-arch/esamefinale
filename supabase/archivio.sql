-- Er Forno · tabella per l'archivio del locale (incolla in Supabase → SQL Editor → Run).
-- Se hai già una tabella "archivio" con colonne diverse, cancellala prima (Table Editor → Delete table).
create table if not exists public.archivio (
  id int primary key,
  dati jsonb not null,
  aggiornato timestamptz default now()
);

-- Permessi: il sito (chiave anon) può leggere e scrivere. Va bene per l'esame (dati di fantasia).
grant select, insert, update on public.archivio to anon;
alter table public.archivio enable row level security;
drop policy if exists "sito legge" on public.archivio;
drop policy if exists "sito scrive" on public.archivio;
drop policy if exists "sito aggiorna" on public.archivio;
create policy "sito legge" on public.archivio for select to anon using (true);
create policy "sito scrive" on public.archivio for insert to anon with check (true);
create policy "sito aggiorna" on public.archivio for update to anon using (true);

-- Tempo reale: gli altri dispositivi ricevono subito i cambiamenti.
alter publication supabase_realtime add table public.archivio;
