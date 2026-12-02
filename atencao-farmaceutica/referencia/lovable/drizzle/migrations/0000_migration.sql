
create type public.app_role as enum ('farmaceutico', 'paciente');
create type public.agendamento_status as enum ('agendado', 'realizado', 'nao_compareceu', 'cancelado');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Ver os próprios papéis" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create table public.bandeira (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  logo text
);
create table public.loja (
  id uuid primary key default gen_random_uuid(),
  bandeira_id uuid not null references public.bandeira(id),
  nome text not null,
  endereco text not null,
  cidade text not null,
  uf text not null
);
create table public.exame (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text not null,
  descricao text,
  unidade text not null,
  casas_decimais int not null default 0 check (casas_decimais between 0 and 4),
  faixa_min numeric not null,
  faixa_max numeric not null,
  preco_padrao numeric(10,2) not null default 0 check (preco_padrao >= 0),
  selo_preparo text,
  orientacao text,
  ativo boolean not null default true
);
create table public.paciente (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.loja(id),
  nome text not null,
  cpf text not null unique check (cpf ~ '^[0-9]{11}$'),
  nascimento date not null,
  celular text,
  cronico boolean not null default false,
  user_id uuid unique,
  created_at timestamptz not null default now()
);
create table public.agendamento (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.loja(id),
  paciente_id uuid not null references public.paciente(id) on delete cascade,
  exame_id uuid not null references public.exame(id),
  data date not null,
  hora time not null,
  status public.agendamento_status not null default 'agendado',
  created_at timestamptz not null default now()
);
create unique index agendamento_horario_ativo_unico on public.agendamento (loja_id, data, hora) where status = 'agendado';
create table public.atendimento (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.loja(id),
  paciente_id uuid not null references public.paciente(id) on delete cascade,
  exame_id uuid not null references public.exame(id),
  valor_resultado numeric not null,
  realizado_em timestamptz not null default now(),
  valor_cobrado numeric(10,2) not null default 0 check (valor_cobrado >= 0),
  observacao text check (observacao is null or char_length(observacao) <= 500),
  agendamento_id uuid unique references public.agendamento(id) on delete set null,
  farmaceutico_id uuid,
  created_at timestamptz not null default now()
);

grant select on public.bandeira, public.loja, public.exame to authenticated;
grant insert, update, delete on public.bandeira, public.loja, public.exame to authenticated;
grant select, insert, update, delete on public.paciente, public.agendamento, public.atendimento to authenticated;
grant all on public.bandeira, public.loja, public.exame, public.paciente, public.agendamento, public.atendimento to service_role;

alter table public.bandeira enable row level security;
alter table public.loja enable row level security;
alter table public.exame enable row level security;
alter table public.paciente enable row level security;
alter table public.agendamento enable row level security;
alter table public.atendimento enable row level security;

create or replace function public.meu_paciente_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.paciente where user_id = auth.uid()
$$;

-- catálogo e loja: leitura para autenticados; escrita só farmacêutico
create policy "Ler bandeira" on public.bandeira for select to authenticated using (true);
create policy "Farmacêutico edita bandeira" on public.bandeira for all to authenticated using (public.has_role(auth.uid(),'farmaceutico')) with check (public.has_role(auth.uid(),'farmaceutico'));
create policy "Ler loja" on public.loja for select to authenticated using (true);
create policy "Farmacêutico edita loja" on public.loja for all to authenticated using (public.has_role(auth.uid(),'farmaceutico')) with check (public.has_role(auth.uid(),'farmaceutico'));
create policy "Ler exame" on public.exame for select to authenticated using (true);
create policy "Farmacêutico edita exame" on public.exame for all to authenticated using (public.has_role(auth.uid(),'farmaceutico')) with check (public.has_role(auth.uid(),'farmaceutico'));

-- paciente
create policy "Farmacêutico gerencia pacientes" on public.paciente for all to authenticated using (public.has_role(auth.uid(),'farmaceutico')) with check (public.has_role(auth.uid(),'farmaceutico'));
create policy "Paciente vê o próprio cadastro" on public.paciente for select to authenticated using (user_id = auth.uid());

-- agendamento
create policy "Farmacêutico gerencia agendamentos" on public.agendamento for all to authenticated using (public.has_role(auth.uid(),'farmaceutico')) with check (public.has_role(auth.uid(),'farmaceutico'));
create policy "Paciente vê os próprios agendamentos" on public.agendamento for select to authenticated using (paciente_id = public.meu_paciente_id());
create policy "Paciente agenda para si" on public.agendamento for insert to authenticated with check (paciente_id = public.meu_paciente_id() and status = 'agendado');

-- atendimento
create policy "Farmacêutico gerencia atendimentos" on public.atendimento for all to authenticated using (public.has_role(auth.uid(),'farmaceutico')) with check (public.has_role(auth.uid(),'farmaceutico'));
create policy "Paciente vê os próprios atendimentos" on public.atendimento for select to authenticated using (paciente_id = public.meu_paciente_id());

-- valida agendamento feito pelo paciente: horário futuro, seg–sáb, 08:00–17:30 de 30 em 30, até 14 dias, exame ativo
create or replace function public.validar_agendamento_paciente()
returns trigger language plpgsql security definer set search_path = public as $$
declare agora timestamp := (now() at time zone 'America/Sao_Paulo');
begin
  if public.has_role(auth.uid(), 'farmaceutico') or auth.uid() is null then return new; end if;
  if (new.data + new.hora) <= agora then raise exception 'Horário indisponível'; end if;
  if new.data > agora::date + 14 then raise exception 'Horário indisponível'; end if;
  if extract(dow from new.data) = 0 then raise exception 'Horário indisponível'; end if;
  if new.hora < time '08:00' or new.hora > time '17:30' or extract(minute from new.hora) not in (0,30) or extract(second from new.hora) <> 0 then
    raise exception 'Horário indisponível';
  end if;
  if not exists (select 1 from public.exame where id = new.exame_id and ativo) then raise exception 'Exame indisponível'; end if;
  return new;
end $$;
create trigger agendamento_validar_paciente before insert on public.agendamento
for each row execute function public.validar_agendamento_paciente();

-- horários ocupados (sem expor quem agendou)
create or replace function public.horarios_ocupados(_loja uuid, _de date, _ate date)
returns table (data date, hora time) language sql stable security definer set search_path = public as $$
  select a.data, a.hora from public.agendamento a
  where a.loja_id = _loja and a.data between _de and _ate and a.status in ('agendado','realizado')
$$;
revoke execute on function public.horarios_ocupados(uuid, date, date) from public, anon;
grant execute on function public.horarios_ocupados(uuid, date, date) to authenticated;

-- seed recarregável (datas relativas a hoje)
create or replace function public.recarregar_seed()
returns void language plpgsql security definer set search_path = public as $$
declare
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  amanha date;
  b uuid := '00000000-0000-0000-0000-0000000000b1';
  l uuid := '00000000-0000-0000-0000-0000000000a1';
  tsh uuid := '00000000-0000-0000-0000-0000000000e1';
  gli uuid := '00000000-0000-0000-0000-0000000000e2';
  farm uuid;
  p record;
  r record;
  ag uuid;
begin
  amanha := hoje + 1;
  if extract(dow from amanha) = 0 then amanha := hoje + 2; end if;

  delete from public.atendimento;
  delete from public.agendamento;
  delete from public.paciente;

  insert into public.bandeira (id, nome, logo) values (b, 'Farmácia Super Popular', 'src/assets/bandeiras/super-popular.png')
    on conflict (id) do update set nome = excluded.nome, logo = excluded.logo;
  insert into public.loja (id, bandeira_id, nome, endereco, cidade, uf) values (l, b, 'Unidade Demonstração', 'Rua Exemplo, 100', 'Cidade Exemplo', 'SP')
    on conflict (id) do update set nome = excluded.nome, endereco = excluded.endereco, cidade = excluded.cidade, uf = excluded.uf;
  insert into public.exame (id, nome, categoria, descricao, unidade, casas_decimais, faixa_min, faixa_max, preco_padrao, selo_preparo, orientacao, ativo) values
    (tsh, 'TSH', 'Tireoide', 'Mede o hormônio que mostra como a tireoide está funcionando.', 'mUI/L', 2, 0.01, 100.00, 40.00, 'Sem jejum', 'Não é necessário jejum. Informe ao farmacêutico os medicamentos que você usa.', true),
    (gli, 'Glicemia capilar', 'Diabetes', 'Mede a quantidade de açúcar no sangue.', 'mg/dL', 0, 20, 600, 10.00, 'Jejum de 8 horas', 'Faça jejum de 8 horas antes do exame. Água é permitida.', false)
  on conflict (id) do update set nome = excluded.nome, categoria = excluded.categoria, descricao = excluded.descricao, unidade = excluded.unidade,
    casas_decimais = excluded.casas_decimais, faixa_min = excluded.faixa_min, faixa_max = excluded.faixa_max, preco_padrao = excluded.preco_padrao,
    selo_preparo = excluded.selo_preparo, orientacao = excluded.orientacao, ativo = excluded.ativo;

  select id into farm from auth.users where email = 'farmaceutico@demo.com';
  if farm is not null then
    insert into public.user_roles (user_id, role) values (farm, 'farmaceutico') on conflict do nothing;
  end if;

  insert into public.paciente (id, loja_id, nome, cpf, nascimento, celular, cronico, user_id) values
    ('00000000-0000-0000-0000-000000000c01', l, 'Maria Aparecida Souza', '12345678909', '1968-03-12', '11987650001', true,  (select id from auth.users where email = '12345678909@paciente.radarsaude.app')),
    ('00000000-0000-0000-0000-000000000c02', l, 'Ana Beatriz Rocha',     '98765432100', '1985-09-04', '11987650002', false, (select id from auth.users where email = '98765432100@paciente.radarsaude.app')),
    ('00000000-0000-0000-0000-000000000c03', l, 'Pedro Henrique Alves',  '52998224725', '1992-11-20', '11987650003', false, (select id from auth.users where email = '52998224725@paciente.radarsaude.app')),
    ('00000000-0000-0000-0000-000000000c04', l, 'José Carlos Lima',      '11144477735', '1959-07-25', '11987650004', true,  null),
    ('00000000-0000-0000-0000-000000000c05', l, 'Lúcia Ferreira',        '39053344705', '1974-01-30', null,          false, null);

  insert into public.user_roles (user_id, role)
    select user_id, 'paciente' from public.paciente where user_id is not null
  on conflict do nothing;

  -- atendimentos passados ligados a agendamentos realizados (dias atrás, hora, valor)
  for r in select * from (values
    ('c01', 170, '09:00', 6.80), ('c01', 120, '10:30', 5.20), ('c01', 75, '08:30', 4.10), ('c01', 20, '15:00', 3.60), ('c01', 0, '08:00', 2.90),
    ('c04', 160, '11:00', 8.40), ('c04', 100, '09:30', 6.10), ('c04', 25, '14:30', 4.50), ('c04', 10, '10:00', 3.80),
    ('c02', 140, '16:00', 1.85), ('c02', 28, '13:30', 2.10), ('c02', 5, '09:00', 1.95),
    ('c03', 90, '17:00', 2.40), ('c03', 15, '11:30', 2.70),
    ('c05', 3, '10:30', 3.10)
  ) as t(pac, dias, hora, valor) loop
    insert into public.agendamento (loja_id, paciente_id, exame_id, data, hora, status)
      values (l, ('00000000-0000-0000-0000-000000000' || r.pac)::uuid, tsh, hoje - r.dias, r.hora::time, 'realizado')
      returning id into ag;
    insert into public.atendimento (loja_id, paciente_id, exame_id, valor_resultado, realizado_em, valor_cobrado, agendamento_id, farmaceutico_id)
      values (l, ('00000000-0000-0000-0000-000000000' || r.pac)::uuid, tsh, r.valor,
        ((hoje - r.dias) + r.hora::time) at time zone 'America/Sao_Paulo', 40.00, ag, farm);
  end loop;

  -- faltas e cancelamento no passado
  insert into public.agendamento (loja_id, paciente_id, exame_id, data, hora, status) values
    (l, '00000000-0000-0000-0000-000000000c03', tsh, hoje - 12, '10:00', 'nao_compareceu'),
    (l, '00000000-0000-0000-0000-000000000c05', tsh, hoje - 40, '14:00', 'nao_compareceu'),
    (l, '00000000-0000-0000-0000-000000000c02', tsh, hoje - 8,  '15:30', 'cancelado');

  -- agendados hoje e no próximo dia útil
  insert into public.agendamento (loja_id, paciente_id, exame_id, data, hora, status) values
    (l, '00000000-0000-0000-0000-000000000c02', tsh, hoje,   '10:00', 'agendado'),
    (l, '00000000-0000-0000-0000-000000000c03', tsh, hoje,   '11:30', 'agendado'),
    (l, '00000000-0000-0000-0000-000000000c04', tsh, hoje,   '14:00', 'agendado'),
    (l, '00000000-0000-0000-0000-000000000c05', tsh, hoje,   '16:00', 'agendado'),
    (l, '00000000-0000-0000-0000-000000000c01', tsh, amanha, '08:30', 'agendado'),
    (l, '00000000-0000-0000-0000-000000000c03', tsh, amanha, '13:00', 'agendado'),
    (l, '00000000-0000-0000-0000-000000000c04', tsh, amanha, '15:30', 'agendado');
end $$;
revoke execute on function public.recarregar_seed() from public, anon, authenticated;
grant execute on function public.recarregar_seed() to service_role;
