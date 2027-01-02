-- Закрытое хранилище игр. Выполняется в Supabase: SQL Editor → вставить целиком → Run.
-- Можно запускать повторно: игры, пароли и прогресс сохраняются.
-- Таблицы лежат в схеме quest, которая недоступна из интернета.
-- Наружу открыты только функции public.quest_*, каждая сама проверяет вход.

create extension if not exists pgcrypto with schema extensions;
create schema if not exists quest;
revoke all on schema quest from public, anon, authenticated;

create table if not exists quest.author (
  id int primary key default 1 check (id = 1),
  key_hash bytea not null
);
create table if not exists quest.games (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  player_hash text not null,
  host_hash text not null,
  player jsonb not null,            -- видят все, кто вошёл
  host jsonb not null,              -- видит только ведущий; места и улики игроки получают по мере открытия
  state jsonb not null,             -- ход игры
  ver bigint not null default 1,
  updated_at timestamptz not null default now()
);
-- Пароли для показа автору: зашифрованы ключом автора, самого ключа в базе нет
alter table quest.games add column if not exists player_box bytea, add column if not exists host_box bytea;
-- Закрытая игра не пускает никого, даже с верным паролем
alter table quest.games add column if not exists closed boolean not null default false;
-- Копия для проверки: автор открывает её вместо настоящей игры, поэтому ход настоящей не меняется
alter table quest.games add column if not exists test_of text references quest.games(id) on delete cascade;
-- Сколько раз в игру сыграли и когда в последний раз
alter table quest.games add column if not exists plays int not null default 0, add column if not exists played_at timestamptz;
create table if not exists quest.files (
  game text not null references quest.games(id) on delete cascade,
  name text not null,
  mime text not null,
  data bytea not null,
  primary key (game, name)
);
-- Анкеты и фото от заказчика: видит только автор
create table if not exists quest.forms (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,39}$'),   -- то же имя, что у игры
  title text not null default '',
  answers text not null default '',
  updated_at timestamptz not null default now()
);
-- Правки автора к промптам для картинок
alter table quest.forms add column if not exists art jsonb not null default '{}';
-- Анкета по полям вместе с контактами клиента. Личная ссылка на неё: отпечаток, сама ссылка под ключом автора, время ответа
alter table quest.forms add column if not exists brief jsonb, add column if not exists link_hash bytea, add column if not exists link_box bytea, add column if not exists sent_at timestamptz;
create unique index if not exists forms_link on quest.forms (link_hash);
-- Шаблоны промптов. Сами шаблоны в открытое хранилище не кладём, они есть только в личном тексте установки
create table if not exists quest.kit (id int primary key default 1 check (id = 1), data jsonb not null);
create table if not exists quest.photos (
  game text not null references quest.forms(id) on delete cascade,
  name text not null,
  mime text not null,
  data bytea not null,
  primary key (game, name)
);
-- имя черновика можно поменять, фото переезжают вместе с ним
do $$ begin
  if (select confupdtype from pg_constraint where conrelid = 'quest.photos'::regclass and contype = 'f') <> 'c' then
    alter table quest.photos drop constraint photos_game_fkey, add constraint photos_game_fkey foreign key (game) references quest.forms(id) on delete cascade on update cascade;
  end if;
end $$;
create table if not exists quest.sessions (
  token_hash bytea primary key,
  game text not null references quest.games(id) on delete cascade,
  role text not null check (role in ('player', 'host')),
  expires_at timestamptz not null default now() + interval '45 days'
);
create table if not exists quest.attempts (
  kind text not null,
  game text not null,
  ip text not null,
  at timestamptz not null default now()
);
create index if not exists attempts_game on quest.attempts (kind, game, at);

alter table quest.author enable row level security;
alter table quest.games enable row level security;
alter table quest.files enable row level security;
alter table quest.forms enable row level security;
alter table quest.photos enable row level security;
alter table quest.kit enable row level security;
alter table quest.sessions enable row level security;
alter table quest.attempts enable row level security;
revoke all on all tables in schema quest from public, anon, authenticated;

-- ---------- внутренние функции ----------

create or replace function quest.digest(p text) returns bytea
language sql immutable set search_path = '' as $$
  select pg_catalog.sha256(pg_catalog.convert_to(coalesce(p, ''), 'UTF8'))
$$;

-- Регистр, пробелы, дефисы и «ё» в пароле не важны: его набирают с телефона.
create or replace function quest.norm(p text) returns text
language sql immutable set search_path = '' as $$
  select replace(btrim(regexp_replace(lower(coalesce(p, '')), '[[:space:]_—–-]+', '-', 'g'), '-'), 'ё', 'е')
$$;

create or replace function quest.pw_hash(p text) returns text
language sql volatile set search_path = '' as $$
  select extensions.crypt(encode(quest.digest(quest.norm(p)), 'hex'), extensions.gen_salt('bf', 10))
$$;

create or replace function quest.pw_ok(p text, h text) returns boolean
language sql stable set search_path = '' as $$
  select extensions.crypt(encode(quest.digest(quest.norm(p)), 'hex'), h) = h
$$;

create or replace function quest.box(p text, p_key text) returns bytea
language sql volatile set search_path = '' as $$
  select extensions.pgp_sym_encrypt(p, btrim(p_key), 'cipher-algo=aes256')
$$;

-- Если ключ автора с тех пор заменили, прочитать пароль нельзя: вернётся null
create or replace function quest.unbox(b bytea, p_key text) returns text
language plpgsql stable set search_path = '' as $$
begin
  return extensions.pgp_sym_decrypt(b, btrim(p_key));
exception when others then
  return null;
end $$;

create or replace function quest.client_ip() returns text
language plpgsql stable set search_path = '' as $$
declare h jsonb;
begin
  h := nullif(current_setting('request.headers', true), '')::jsonb;
  return coalesce(h->>'cf-connecting-ip', h->>'x-real-ip',
    btrim(regexp_replace(h->>'x-forwarded-for', '^.*,', '')), 'unknown');
exception when others then
  return 'unknown';
end $$;

create or replace function quest.session(p_token text) returns quest.sessions
language plpgsql stable set search_path = '' as $$
declare s quest.sessions;
begin
  select * into s from quest.sessions
   where token_hash = quest.digest(p_token) and expires_at > now();
  if s.game is null then
    raise exception 'no_session' using errcode = 'P0001';
  end if;
  return s;
end $$;

create or replace function quest.need_author(p_key text) returns void
language plpgsql stable set search_path = '' as $$
begin
  if not exists (select 1 from quest.author where key_hash = quest.digest(btrim(coalesce(p_key, '')))) then
    raise exception 'bad_author_key' using errcode = 'P0001';
  end if;
end $$;

create or replace function quest.fresh_state(p_player jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('at', 0, 'max', 0, 'cl', '[]'::jsonb, 'h',
    (select jsonb_object_agg(x->>'id', jsonb_build_object(
        'fl', 3, 'used', false, 'rr', coalesce((x->>'rr')::int, 0), 'gift', ''))
       from jsonb_array_elements(p_player->'heroes') x))
$$;

-- Целое число в заданных границах; всё остальное превращается в null
create or replace function quest.int_in(p jsonb, lo int, hi int) returns int
language plpgsql immutable set search_path = '' as $$
declare n numeric;
begin
  if p is null or jsonb_typeof(p) <> 'number' then return null; end if;
  n := p::text::numeric;
  if n <> trunc(n) or n < lo or n > hi then return null; end if;
  return n::int;
end $$;

-- Картинка противника: файл foe-<k> из игры или та, что автор загрузил в админке, в разделе «Картинки»
create or replace function quest.foe_pic(g quest.games, p_k text) returns table (mime text, data bytea)
language sql stable set search_path = '' as $$
  select f.mime, f.data from (
    select 1 o, x.mime, x.data from quest.files x where x.game = g.id and x.name = 'foe-' || p_k
    union all
    select 2, p.mime, p.data from quest.photos p where p.game = coalesce(g.test_of, g.id) and p.name =
      (select 'art/side:' || lower(btrim(e->>'nm')) from jsonb_array_elements(g.host->'foes') e where e->>'k' = p_k limit 1)
  ) f order by f.o limit 1
$$;

-- Состояние игры. У закрытых мест игрок видит только название (или lk, если настоящее название выдаёт тайну),
-- целиком получает только открытые места, найденные улики, подаренную вещь и противника, пока идёт битва.
create or replace function quest.view(g quest.games, p_role text) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('ver', g.ver, 'state', g.state) ||
    case when p_role = 'host' then '{"fights": true}'::jsonb else jsonb_build_object(
      'foe', (select jsonb_build_object('nm', e->'nm', 'need', e->'need', 'needOut', e->'needOut', 'pic', exists (select 1 from quest.foe_pic(g, e->>'k')))
                from jsonb_array_elements(g.host->'foes') e where e->>'k' = g.state->'fight'->>'k' limit 1),
      'locs', (select coalesce(jsonb_agg(case when i - 1 <= (g.state->>'max')::int then l
                 else jsonb_build_object('x', l->'x', 'y', l->'y', 'ch', l->'ch', 'nm', coalesce(l->'lk', l->'nm')) end order by i), '[]'::jsonb)
                 from jsonb_array_elements(g.host->'locs') with ordinality t(l, i)),
      'clues', (select coalesce(jsonb_agg(case when g.state->'cl' @> to_jsonb((i - 1)::int)
                 then jsonb_build_object('t', c->'t', 'x', c->'x') else 'null'::jsonb end order by i), '[]'::jsonb)
                 from jsonb_array_elements(g.host->'clues') with ordinality t(c, i)),
      'gifts', (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb)
                 from jsonb_each(coalesce(g.host->'gifts', '{}'::jsonb)) t(k, v)
                where exists (select 1 from jsonb_each(g.state->'h') h(id, s) where s->>'gift' = k)))
    end
$$;

-- ---------- вход и игра ----------

create or replace function public.quest_login(p_game text, p_password text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  g quest.games; v_ip text := quest.client_ip(); v_role text; v_token text;
  v_game text := left(lower(coalesce(p_game, '')), 40);
  v_dummy constant text := '$2a$10$j18Wiv9njTFCzlVfdB6Uf.nf6O15q1fINbiZOBaYf6icHdQfyLlVO';
begin
  -- запросы с одного адреса идут по очереди, иначе лимит обходится пачкой одновременных попыток
  perform pg_advisory_xact_lock(hashtextextended('quest_login:' || v_ip, 0));
  delete from quest.attempts where at < now() - interval '1 day';
  if (select count(*) from quest.attempts where kind = 'login' and ip = v_ip and at > now() - interval '10 minutes') >= 15
     or (select count(*) from quest.attempts where kind = 'login' and game = v_game and at > now() - interval '10 minutes') >= 300 then
    return jsonb_build_object('ok', false, 'error', 'wait');
  end if;
  select * into g from quest.games where id = v_game;
  if length(coalesce(p_password, '')) <= 200 then
    -- обе проверки выполняются всегда, чтобы время ответа ничего не подсказывало
    if quest.pw_ok(p_password, coalesce(g.player_hash, v_dummy)) and g.id is not null then v_role := 'player'; end if;
    if quest.pw_ok(p_password, coalesce(g.host_hash, v_dummy)) and g.id is not null then v_role := 'host'; end if;
  end if;
  if v_role is null then
    insert into quest.attempts (kind, game, ip) values ('login', v_game, v_ip);
    return jsonb_build_object('ok', false, 'error', 'bad');
  end if;
  if g.closed then return jsonb_build_object('ok', false, 'error', 'closed'); end if;
  delete from quest.sessions where expires_at < now();
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into quest.sessions (token_hash, game, role) values (quest.digest(v_token), g.id, v_role);
  return jsonb_build_object('ok', true, 'token', v_token, 'role', v_role);
end $$;

-- Приветствие первого экрана. Единственное, что видно до пароля тому, у кого есть ссылка.
create or replace function public.quest_hello(p_game text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('title', player->'title', 'text', player->'welcome', 'lang', player->'lang')
    from quest.games where id = left(lower(coalesce(p_game, '')), 40) and not closed
$$;

create or replace function public.quest_load(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s quest.sessions := quest.session(p_token); g quest.games;
begin
  select * into g from quest.games where id = s.game;
  return quest.view(g, s.role) || jsonb_build_object('role', s.role, 'player', g.player)
    || case when s.role = 'host' then jsonb_build_object('host', g.host, 'pics', (select coalesce(jsonb_agg(e->'k'), '[]'::jsonb)
         from jsonb_array_elements(g.host->'foes') e where exists (select 1 from quest.foe_pic(g, e->>'k')))) else '{}'::jsonb end;
end $$;

create or replace function public.quest_file(p_token text, p_name text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s quest.sessions := quest.session(p_token); g quest.games;
begin
  -- противника игрок видит только во время битвы с ним
  if p_name like 'foe%' then
    select * into g from quest.games where id = s.game;
    if p_name not like 'foe:%' or (s.role <> 'host' and g.state->'fight'->>'k' is distinct from substr(p_name, 5)) then return null; end if;
    return (select jsonb_build_object('mime', f.mime, 'data', encode(f.data, 'base64')) from quest.foe_pic(g, substr(p_name, 5)) f);
  end if;
  return (select jsonb_build_object('mime', f.mime, 'data', encode(f.data, 'base64'))
            from quest.files f where f.game = s.game and f.name = p_name);
end $$;

create or replace function public.quest_state(p_token text, p_ver bigint default 0) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s quest.sessions := quest.session(p_token); g quest.games;
begin
  if (select ver from quest.games where id = s.game) = p_ver then
    return jsonb_build_object('ver', p_ver);
  end if;
  select * into g from quest.games where id = s.game;
  return quest.view(g, s.role);
end $$;

-- Игрок меняет только отметку «сила использована» и тратит перебросы
create or replace function public.quest_player_set(p_token text, p_hero text, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s quest.sessions := quest.session(p_token); g quest.games; h jsonb; n int;
begin
  select * into g from quest.games where id = s.game for update;
  h := g.state->'h'->p_hero;
  if h is null then raise exception 'bad_hero' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_patch->'used') = 'boolean' then h := h || jsonb_build_object('used', p_patch->'used'); end if;
  n := quest.int_in(p_patch->'rr', 0, (h->>'rr')::int);
  if n is not null then h := h || jsonb_build_object('rr', n); end if;
  update quest.games set state = jsonb_set(state, array['h', p_hero], h), ver = ver + 1
   where id = g.id returning * into g;
  return quest.view(g, s.role);
end $$;

create or replace function public.quest_code(p_token text, p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s quest.sessions := quest.session(p_token); g quest.games; v_i int;
begin
  select * into g from quest.games where id = s.game for update;
  if (select count(*) from quest.attempts where kind = 'code' and game = g.id and at > now() - interval '5 minutes') >= 25 then
    return jsonb_build_object('ok', false, 'error', 'wait');
  end if;
  select i - 1 into v_i from jsonb_array_elements(g.host->'clues') with ordinality t(c, i) where c->>'code' = p_code limit 1;
  if v_i is null then
    insert into quest.attempts (kind, game, ip) values ('code', g.id, quest.client_ip());
    return jsonb_build_object('ok', false, 'error', 'bad');
  end if;
  if not g.state->'cl' @> to_jsonb(v_i) then
    update quest.games set state = jsonb_set(state, '{cl}', state->'cl' || to_jsonb(v_i)), ver = ver + 1
     where id = g.id returning * into g;
  end if;
  return quest.view(g, s.role) || jsonb_build_object('ok', true, 'i', v_i);
end $$;

create or replace function public.quest_host_set(p_token text, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  s quest.sessions := quest.session(p_token); g quest.games; st jsonb; h jsonb; k text; v jsonb;
  n int; m int; v_locs int; v_clues int;
begin
  if s.role <> 'host' then raise exception 'host_only' using errcode = 'P0001'; end if;
  select * into g from quest.games where id = s.game for update;
  st := g.state; v_locs := jsonb_array_length(g.host->'locs'); v_clues := jsonb_array_length(g.host->'clues');
  n := quest.int_in(p_patch->'loc'->'at', 0, v_locs - 1);
  m := quest.int_in(p_patch->'loc'->'max', 0, v_locs - 1);
  if n is not null and m is not null then
    st := st || jsonb_build_object('at', n, 'max', greatest(n, m));
  end if;
  if jsonb_typeof(p_patch->'cl') = 'array' then
    st := st || jsonb_build_object('cl', (select coalesce(jsonb_agg(distinct i), '[]'::jsonb)
      from (select quest.int_in(e, 0, v_clues - 1) i from jsonb_array_elements(p_patch->'cl') e) q where i is not null));
  end if;
  -- где уже были внутри главы: «глава-место»
  if jsonb_typeof(p_patch->'seen') = 'array' then
    st := st || jsonb_build_object('seen', (select coalesce(jsonb_agg(e), '[]'::jsonb) from
      (select distinct e from jsonb_array_elements(p_patch->'seen') e
        where jsonb_typeof(e) = 'string' and e#>>'{}' ~ '^[0-9]{1,2}-[0-9]{1,2}$' limit 100) q));
  end if;
  -- битва, которую ведущий показывает игрокам; null её убирает
  if p_patch ? 'fight' then
    v := p_patch->'fight';
    if jsonb_typeof(v) = 'object' and exists (select 1 from jsonb_array_elements(g.host->'foes') e where e->'k' = v->'k') then
      st := st || jsonb_build_object('fight', jsonb_build_object('k', v->'k', 'h', coalesce(quest.int_in(v->'h', 0, 9), 0), 'r', coalesce(quest.int_in(v->'r', 1, 99), 1)));
    else st := st - 'fight'; end if;
  end if;
  if jsonb_typeof(p_patch->'h') = 'object' then
    for k, v in select * from jsonb_each(p_patch->'h') loop
      h := st->'h'->k;
      continue when h is null or jsonb_typeof(v) <> 'object';
      if quest.int_in(v->'fl', 0, 5) is not null then h := h || jsonb_build_object('fl', v->'fl'); end if;
      if quest.int_in(v->'rr', 0, 9) is not null then h := h || jsonb_build_object('rr', v->'rr'); end if;
      if jsonb_typeof(v->'used') = 'boolean' then h := h || jsonb_build_object('used', v->'used'); end if;
      if jsonb_typeof(v->'gift') = 'string' and (v->>'gift' = '' or g.host->'gifts' ? (v->>'gift')) then
        h := h || jsonb_build_object('gift', v->'gift');
      end if;
      st := jsonb_set(st, array['h', k], h);
    end loop;
  end if;
  update quest.games set state = st, ver = ver + 1 where id = g.id returning * into g;
  return quest.view(g, s.role);
end $$;

-- Игра сыграна, когда ведущий впервые открыл последнее место. Копии для проверки не считаются,
-- а повтор в течение часа считается той же игрой: ведущий мог сбросить ход и вернуться
create or replace function quest.count_play() returns trigger
language plpgsql set search_path = '' as $$
declare v_last int := jsonb_array_length(new.host->'locs') - 1;
begin
  if new.test_of is null and new.host->'locs' = old.host->'locs' and (new.state->>'max')::int = v_last and (old.state->>'max')::int < v_last
    and coalesce(old.played_at < now() - interval '1 hour', true) then
    new.plays := old.plays + 1; new.played_at := now();
  end if;
  return new;
end $$;
drop trigger if exists count_play on quest.games;
create trigger count_play before update of state on quest.games for each row execute function quest.count_play();

-- ---------- загрузка игр автором ----------

create or replace function public.quest_author_list(p_key text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform quest.need_author(p_key);
  return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'live', g.id is not null,
      'title', coalesce(nullif(f.title, ''), g.player->>'title', id), 'answers', coalesce(f.answers, ''), 'welcome', g.player->>'welcome', 'art', coalesce(f.art, '{}'::jsonb), 'closed', coalesce(g.closed, false),
      'brief', f.brief, 'link', quest.unbox(f.link_box, p_key), 'sent', f.sent_at, 'plays', coalesce(g.plays, 0), 'played', g.played_at,
      'step', (g.state->>'max')::int + 1, 'found', jsonb_array_length(g.state->'cl'), 'run', g.state->>'run',
      'photos', (select coalesce(jsonb_agg(p.name order by p.name), '[]'::jsonb) from quest.photos p where p.game = id),
      'pp', quest.unbox(g.player_box, p_key), 'hp', quest.unbox(g.host_box, p_key),
      'updated', greatest(f.updated_at, g.updated_at)) order by greatest(f.updated_at, g.updated_at) desc), '[]'::jsonb)
    from quest.forms f full join (select * from quest.games where test_of is null) g using (id));
end $$;

-- Черновик: рабочее название и ответы анкеты, у загруженной игры ещё и приветствие. Игра с тем же именем появляется, когда загружен её файл.
drop function if exists public.quest_author_form(text, text, text, text), public.quest_author_form(text, text, text, text, text), public.quest_author_form(text, text, text, text, text, jsonb);
create or replace function public.quest_author_form(p_key text, p_game text, p_title text, p_answers text, p_welcome text default null, p_art jsonb default null,
  p_brief jsonb default null, p_sent timestamptz default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform quest.need_author(p_key);
  if coalesce(p_game, '') !~ '^[a-z0-9][a-z0-9-]{1,39}$' then raise exception 'bad_game_id' using errcode = 'P0001'; end if;
  if length(p_title) > 200 or length(p_answers) > 200000 or length(p_welcome) > 240 or length(p_art::text) > 200000 or length(p_brief::text) > 400000 then raise exception 'too_long' using errcode = 'P0001'; end if;
  -- пока анкета была открыта у автора, клиент мог прислать ответы: не затираем их
  if jsonb_typeof(p_brief) = 'object' and exists (select 1 from quest.forms where id = p_game and sent_at is not null and sent_at is distinct from p_sent for update) then
    raise exception 'brief_changed' using errcode = 'P0001';
  end if;
  insert into quest.forms (id, title, answers) values (p_game, btrim(coalesce(p_title, '')), coalesce(p_answers, ''))
  on conflict (id) do update set title = excluded.title, answers = excluded.answers, updated_at = now();
  if jsonb_typeof(p_art) = 'object' then update quest.forms set art = p_art where id = p_game; end if;
  if jsonb_typeof(p_brief) = 'object' then update quest.forms set brief = p_brief where id = p_game; end if;
  -- имена героев из анкеты сразу попадают в загруженную игру
  if jsonb_typeof(p_art->'names') = 'object' then
    update quest.games set player = player || jsonb_build_object('names', p_art->'names'), updated_at = now()
      where id = p_game and player->'names' is distinct from p_art->'names';
  end if;
  if p_welcome is not null then
    update quest.games set player = player || jsonb_build_object('welcome', btrim(p_welcome)) where id = p_game;
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Закрыть игру: все устройства выходят, новый вход невозможен, пока автор не откроет её снова
create or replace function public.quest_author_close(p_key text, p_game text, p_closed boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform quest.need_author(p_key);
  update quest.games set closed = coalesce(p_closed, true) where id = p_game;
  if coalesce(p_closed, true) then delete from quest.sessions where game = p_game; end if;
  return jsonb_build_object('ok', true);
end $$;

-- Начать игру заново: ход с начала, копии для проверки удаляются.
-- Содержание, картинки, пароли и анкета остаются. По времени сброса (run) устройства понимают, что пора забыть свои отметки о прошлой игре
create or replace function public.quest_author_reset(p_key text, p_game text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_run jsonb := to_jsonb(clock_timestamp());
begin
  perform quest.need_author(p_key);
  update quest.games set state = quest.fresh_state(player) || jsonb_build_object('run', v_run), ver = ver + 1 where id = p_game and test_of is null;
  if not found then raise exception 'need_pack' using errcode = 'P0001'; end if;
  delete from quest.attempts where kind = 'code' and game = p_game;
  delete from quest.games where test_of = p_game;
  return jsonb_build_object('run', v_run);
end $$;

-- Личная ссылка на анкету: первая выдача, повторное открытие после ответа или закрытие
create or replace function public.quest_author_link(p_key text, p_game text, p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare f quest.forms; v_link text;
begin
  perform quest.need_author(p_key);
  select * into f from quest.forms where id = p_game for update;
  if f.id is null then raise exception 'bad_game_id' using errcode = 'P0001'; end if;
  if not coalesce(p_on, false) then
    update quest.forms set link_hash = null, link_box = null where id = p_game;
    return jsonb_build_object('link', null);
  end if;
  v_link := coalesce(quest.unbox(f.link_box, p_key), encode(extensions.gen_random_bytes(20), 'hex'));
  update quest.forms set link_hash = quest.digest(v_link), link_box = quest.box(v_link, p_key), sent_at = null where id = p_game;
  return jsonb_build_object('link', v_link);
end $$;

-- Проверка игры автором: отдельная копия с начала, вход на 12 часов. Настоящая игра и её ход не трогаются
create or replace function public.quest_author_open(p_key text, p_game text, p_role text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g quest.games; v_id text; v_token text := encode(extensions.gen_random_bytes(32), 'hex'); v_no text;
begin
  perform quest.need_author(p_key);
  if coalesce(p_role, '') not in ('player', 'host') then raise exception 'bad_role' using errcode = 'P0001'; end if;
  select * into g from quest.games where id = p_game and test_of is null for update;
  if g.id is null then raise exception 'need_pack' using errcode = 'P0001'; end if;
  delete from quest.sessions where expires_at < now();
  delete from quest.games t where t.test_of is not null and (not exists (select 1 from quest.sessions s where s.game = t.id)
    or t.test_of = g.id and t.updated_at <> g.updated_at);
  select id into v_id from quest.games where test_of = g.id limit 1;
  if v_id is null then
    v_id := 'test-' || encode(extensions.gen_random_bytes(12), 'hex');
    v_no := quest.pw_hash(encode(extensions.gen_random_bytes(32), 'hex'));
    insert into quest.games (id, player_hash, host_hash, player, host, state, updated_at, test_of)
      values (v_id, v_no, v_no, g.player || jsonb_build_object('title', coalesce(g.player->>'title', '') || ' (проверка)'), g.host, quest.fresh_state(g.player), g.updated_at, g.id);
    insert into quest.files (game, name, mime, data) select v_id, name, mime, data from quest.files where game = g.id;
  end if;
  insert into quest.sessions (token_hash, game, role, expires_at) values (quest.digest(v_token), v_id, p_role, now() + interval '12 hours');
  return jsonb_build_object('id', v_id, 'token', v_token);
end $$;

-- Для промптов: шаблоны и то, что нужно знать из загруженной игры
create or replace function public.quest_author_art(p_key text, p_game text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform quest.need_author(p_key);
  return jsonb_build_object('kit', (select data from quest.kit), 'pack', (select jsonb_build_object(
    'player', jsonb_build_object('title', player->'title', 'heroes', player->'heroes', 'names', player->'names'),
    'host', jsonb_build_object('locs', host->'locs', 'foes', host->'foes', 'scenes', host->'scenes')) from quest.games where id = p_game));
end $$;

create or replace function public.quest_author_photo(p_key text, p_game text, p_name text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform quest.need_author(p_key);
  return (select jsonb_build_object('mime', mime, 'data', encode(data, 'base64')) from quest.photos where game = p_game and name = p_name);
end $$;

-- Пустое содержимое удаляет фото
create or replace function public.quest_author_photo_set(p_key text, p_game text, p_name text, p_data text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform quest.need_author(p_key);
  if p_data is null then
    delete from quest.photos where game = p_game and name = p_name;
  else
    insert into quest.photos (game, name, mime, data) values (p_game, left(p_name, 200), 'image/jpeg', decode(p_data, 'base64'))
    on conflict (game, name) do update set data = excluded.data;
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Пустой пароль оставляет прежний, пустой набор (p_player, p_host) оставляет прежнее содержание
create or replace function public.quest_author_save(p_key text, p_game text, p_player_pw text, p_host_pw text,
  p_player jsonb, p_host jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g quest.games; v_ph text; v_hh text; v_state jsonb; v_new boolean;
  v_pp text := nullif(quest.norm(p_player_pw), ''); v_hp text := nullif(quest.norm(p_host_pw), '');
begin
  perform quest.need_author(p_key);
  p_player := nullif(p_player, 'null'::jsonb); p_host := nullif(p_host, 'null'::jsonb);
  if coalesce(p_game, '') !~ '^[a-z0-9][a-z0-9-]{1,39}$' then raise exception 'bad_game_id' using errcode = 'P0001'; end if;
  select * into g from quest.games where id = p_game for update;
  v_new := g.id is null;
  if v_new and (v_pp is null or v_hp is null) then raise exception 'need_passwords' using errcode = 'P0001'; end if;
  if v_new and (p_player is null or p_host is null) then raise exception 'need_pack' using errcode = 'P0001'; end if;
  if length(v_pp) < 8 or length(v_hp) < 8 then raise exception 'short_password' using errcode = 'P0001'; end if;
  if v_pp = v_hp or (v_hp is null and quest.pw_ok(v_pp, g.host_hash)) or (v_pp is null and quest.pw_ok(v_hp, g.player_hash)) then
    raise exception 'same_password' using errcode = 'P0001';
  end if;
  v_ph := case when v_pp is null then g.player_hash else quest.pw_hash(v_pp) end;
  v_hh := case when v_hp is null then g.host_hash else quest.pw_hash(v_hp) end;
  if p_player is not null and (jsonb_typeof(p_player->'heroes') is distinct from 'array'
      or jsonb_typeof(p_host->'locs') is distinct from 'array' or jsonb_typeof(p_host->'clues') is distinct from 'array') then
    raise exception 'bad_pack' using errcode = 'P0001';
  end if;
  -- новая версия той же игры сохраняет ход, если состав героев, мест и улик прежний
  v_state := case
    when p_player is null then g.state
    when not v_new
      and jsonb_path_query_array(g.player, '$.heroes[*].id') = jsonb_path_query_array(p_player, '$.heroes[*].id')
      and jsonb_array_length(g.host->'locs') = jsonb_array_length(p_host->'locs')
      and jsonb_array_length(g.host->'clues') = jsonb_array_length(p_host->'clues') then g.state
    else quest.fresh_state(p_player) end;
  insert into quest.games (id, player_hash, host_hash, player, host, state)
    values (p_game, v_ph, v_hh, coalesce(p_player, g.player), coalesce(p_host, g.host), v_state)
  on conflict (id) do update set player_hash = excluded.player_hash, host_hash = excluded.host_hash,
    player = excluded.player, host = excluded.host, state = excluded.state,
    ver = quest.games.ver + 1, updated_at = now();
  update quest.games set player_box = case when v_pp is null then player_box else quest.box(btrim(p_player_pw), p_key) end,
    host_box = case when v_hp is null then host_box else quest.box(btrim(p_host_pw), p_key) end where id = p_game;
  -- смена пароля закрывает вход со всех устройств, где он был введён
  if not v_new and v_pp is not null then delete from quest.sessions where game = p_game and role = 'player'; end if;
  if not v_new and v_hp is not null then delete from quest.sessions where game = p_game and role = 'host'; end if;
  return jsonb_build_object('ok', true, 'new', v_new);
end $$;

create or replace function public.quest_author_file(p_key text, p_game text, p_name text, p_mime text, p_data text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform quest.need_author(p_key);
  if p_mime !~ '^image/(jpeg|png|webp)$' then raise exception 'bad_file' using errcode = 'P0001'; end if;
  insert into quest.files (game, name, mime, data) values (p_game, p_name, p_mime, decode(p_data, 'base64'))
  on conflict (game, name) do update set mime = excluded.mime, data = excluded.data;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.quest_author_delete(p_key text, p_game text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform quest.need_author(p_key);
  delete from quest.forms where id = p_game;
  delete from quest.games where id = p_game;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- анкета клиента ----------
-- По личной ссылке можно только отправить ответы и фото, прочитать ничего нельзя. После отправки ссылка закрывается.

-- Имя для ссылки можно менять, пока файл игры не загружен. Ссылка на анкету от него не зависит и продолжает работать
create or replace function public.quest_author_rename(p_key text, p_game text, p_new text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform quest.need_author(p_key);
  if coalesce(p_new, '') !~ '^[a-z0-9][a-z0-9-]{1,39}$' then raise exception 'bad_game_id' using errcode = 'P0001'; end if;
  if exists (select 1 from quest.games where id = p_game) then raise exception 'live_game' using errcode = 'P0001'; end if;
  if exists (select 1 from quest.forms where id = p_new) or exists (select 1 from quest.games where id = p_new) then raise exception 'id_taken' using errcode = 'P0001'; end if;
  update quest.forms set id = p_new where id = p_game;
  if not found then raise exception 'bad_game_id' using errcode = 'P0001'; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function quest.brief_form(p_link text) returns quest.forms
language plpgsql set search_path = '' as $$
declare f quest.forms;
begin
  select * into f from quest.forms where link_hash = quest.digest(p_link) for update;
  if f.id is null then raise exception 'no_link' using errcode = 'P0001'; end if;
  if f.sent_at is not null then raise exception 'already_sent' using errcode = 'P0001'; end if;
  return f;
end $$;

create or replace function public.quest_brief_open(p_link text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare f quest.forms := quest.brief_form(p_link);
begin
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.quest_brief_photo(p_link text, p_name text, p_data text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare f quest.forms := quest.brief_form(p_link); v bytea; v_name text := left(coalesce(p_name, ''), 200);
begin
  if length(p_data) > 3000000 or v_name = '' then raise exception 'too_long' using errcode = 'P0001'; end if;
  v := decode(p_data, 'base64');
  if v is null or substring(v from 1 for 3) <> '\xffd8ff'::bytea then raise exception 'bad_file' using errcode = 'P0001'; end if;
  if (select count(*) from quest.photos where game = f.id and name <> v_name) >= 40 then raise exception 'too_many' using errcode = 'P0001'; end if;
  insert into quest.photos (game, name, mime, data) values (f.id, v_name, 'image/jpeg', v)
  on conflict (game, name) do update set data = excluded.data;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.quest_brief_send(p_link text, p_brief jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare f quest.forms := quest.brief_form(p_link);
begin
  if jsonb_typeof(p_brief) is distinct from 'object' then raise exception 'bad_brief' using errcode = 'P0001'; end if;
  if length(p_brief::text) > 200000 then raise exception 'too_long' using errcode = 'P0001'; end if;
  update quest.forms set brief = p_brief, sent_at = now(), updated_at = now() where id = f.id;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- права ----------

revoke all on all functions in schema quest from public, anon, authenticated;
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname like 'quest\_%' loop
    execute format('revoke all on function %s from public', f);
    execute format('grant execute on function %s to anon, authenticated', f);
  end loop;
end $$;
notify pgrst, 'reload schema';

-- ---------- ключ автора ----------
-- Показывается один раз, в базе остаётся только его отпечаток.
-- Потеряли ключ: выполните  delete from quest.author;  и запустите этот файл ещё раз.
create or replace function quest.first_author_key() returns text
language plpgsql set search_path = '' as $$
declare k text := encode(extensions.gen_random_bytes(20), 'hex');
begin
  insert into quest.author (key_hash) values (quest.digest(k)) on conflict do nothing;
  return case when found then k else 'Ключ уже создан раньше, он не изменился' end;
end $$;
revoke all on function quest.first_author_key() from public, anon, authenticated;
select quest.first_author_key() as "Ключ автора";
