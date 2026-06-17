-- Выполни этот код в Supabase: Project → SQL Editor → New query → вставь и нажми Run

create table if not exists app_storage (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

-- Разрешаем всем читать и писать (для прототипа этого достаточно;
-- для продакшена позже стоит сузить через Row Level Security)
alter table app_storage enable row level security;

create policy "Allow public read" on app_storage
  for select using (true);

create policy "Allow public write" on app_storage
  for insert with check (true);

create policy "Allow public update" on app_storage
  for update using (true);
