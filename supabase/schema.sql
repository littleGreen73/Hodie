-- Hodie · esquema Supabase (entreno, comida, cuerpo, diario, tareas y hábitos)
-- Ejecutar entero en Supabase → SQL Editor → New query → Run.
-- Todos los ids son texto generado en el cliente (permite guardar sin conexión y reintentar sin duplicar).

create table if not exists profiles (
  user_id uuid primary key references auth.users on delete cascade default auth.uid(),
  sex text check (sex in ('h','m')) default 'h',
  birth_year int,
  height_cm numeric,
  activity numeric default 1.55,          -- factor de actividad 1.2 – 1.9
  goal text check (goal in ('cut','recomp','bulk')) default 'recomp',
  week_mode_id text,
  kcal_offset int default 0,              -- ajustes semanales aplicados (+/- kcal)
  updated_at timestamptz default now()
);

create table if not exists modes (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  name text not null,
  plate text default 'red',               -- red | blue | yellow | green
  kind text check (kind in ('fuerza','circuito')) default 'fuerza',
  sets int default 4, reps int default 8, pct int default 75, rest_s int default 120,
  carb_bias int default 0,                -- -1 menos hidratos, 0 normal, 1 más hidratos
  position int default 0
);

create table if not exists exercises (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  name text not null,
  muscle_group text,
  equip text,
  e1rm numeric default 0,
  last_kg numeric default 0
);

create table if not exists routines (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  name text not null,
  folder text default 'General',
  kind text check (kind in ('fuerza','circuito')) default 'fuerza',
  exercise_ids text[] default '{}',
  superset_with jsonb default '{}'::jsonb  -- {"exId": "exId"} pares en superserie
);

create table if not exists workouts (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  started_at timestamptz not null,
  ended_at timestamptz,
  routine_name text,
  mode_name text,
  volume_kg numeric default 0,
  source text default 'app',              -- app | hevy
  external_key text,
  notion_synced_at timestamptz,
  unique (user_id, external_key)
);

create table if not exists workout_sets (
  id text primary key,
  workout_id text not null references workouts on delete cascade,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  exercise_name text not null,
  set_index int,
  set_type text default 'normal',         -- normal | warmup | dropset | failure
  kg numeric, reps int, e1rm numeric,
  notion_synced_at timestamptz
);

create table if not exists food_log (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  eaten_at timestamptz not null default now(),
  meal text,                              -- desayuno | almuerzo | merienda | cena
  name text not null,
  grams numeric,
  kcal numeric, protein numeric, carbs numeric, fat numeric,
  source text,                            -- foto | texto | codigo | manual | favorita
  notion_synced_at timestamptz
);

create table if not exists food_favorites (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  name text not null,
  items jsonb not null                    -- [{name, grams, kcal100, p100, c100, f100}]
);

create table if not exists body_metrics (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  measured_at timestamptz not null,
  weight_kg numeric, body_fat_pct numeric, lean_mass_kg numeric, bmi numeric,
  source text default 'manual',           -- manual | salud
  notion_synced_at timestamptz
);

create table if not exists daily_health (
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  day date not null,
  steps int, active_kcal numeric,
  notion_synced_at timestamptz,
  primary key (user_id, day)
);

-- Seguridad: cada usuario solo ve y escribe lo suyo
do $$
declare t text;
begin
  foreach t in array array['profiles','modes','exercises','routines','workouts','workout_sets','food_log','food_favorites','body_metrics','daily_health'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists own_rows on %I', t);
    execute format('create policy own_rows on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

-- Si una fila cambia, se vuelve a marcar como pendiente de copiar a Notion
create or replace function mark_unsynced() returns trigger language plpgsql as $$
begin
  if new.notion_synced_at is not distinct from old.notion_synced_at then new.notion_synced_at := null; end if;
  return new;
end $$;
do $$
declare t text;
begin
  foreach t in array array['workouts','food_log','body_metrics','daily_health'] loop
    execute format('drop trigger if exists trg_unsync on %I', t);
    execute format('create trigger trg_unsync before update on %I for each row execute function mark_unsynced()', t);
  end loop;
end $$;

create index if not exists idx_sets_workout on workout_sets(workout_id);
create index if not exists idx_food_day on food_log(user_id, eaten_at);
create index if not exists idx_body_day on body_metrics(user_id, measured_at);

-- Si ya ejecutaste el esquema antes:
alter table exercises add column if not exists equip text;

-- ===== Diario, tareas y hábitos =====
create table if not exists tasks (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  day date not null,
  title text not null,
  time text,                              -- "09:30" o vacío
  prio int default 0,                     -- 1-3 = las 3 importantes, 0 = normal
  done boolean default false,
  area text
);

create table if not exists habits (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  name text not null,
  icon text default 'mind',
  color text default 'green',
  target int default 7,                   -- veces por semana
  auto text,                              -- gym | sleep7 | steps10k | null (manual)
  position int default 0
);

create table if not exists habit_logs (
  id text primary key,                    -- "<habit_id>:<día>"
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  habit_id text not null references habits on delete cascade,
  day date not null,
  done boolean default true
);

create table if not exists day_entries (
  id text primary key,                    -- la fecha "2026-10-21"
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  day date not null,
  mood int,                               -- 0 muy mal … 4 genial
  factors text[] default '{}',
  intent text, grat text,                 -- reflexión de la mañana
  good text, impr text,                   -- revisión de la noche
  cover_id text,                          -- momento elegido como portada
  notion_synced_at timestamptz
);

create table if not exists memos (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  day date not null,
  text text not null,
  tags text[] default '{}'
);

create table if not exists moments (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  day date not null,
  time text,
  type text not null,                     -- foto | evento | lugar | nota
  title text,
  sub text,
  photo_url text,                         -- foto subida por el Atajo (Supabase Storage)
  comment text,
  tags text[] default '{}'
);

alter table daily_health add column if not exists sleep_h numeric;

do $$
declare t text;
begin
  foreach t in array array['tasks','habits','habit_logs','day_entries','memos','moments'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists own_rows on %I', t);
    execute format('create policy own_rows on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;
create index if not exists idx_tasks_day on tasks(user_id, day);
create index if not exists idx_logs_day on habit_logs(user_id, day);
create index if not exists idx_moments_day on moments(user_id, day);
