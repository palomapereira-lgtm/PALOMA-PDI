alter table public.loja add column if not exists codigo_convite text;
update public.loja set codigo_convite = '[REMOVIDO]' where nome = 'Unidade Demonstração';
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
  r record;
  ag uuid;
begin
  amanha := hoje + 1;
  if extract(dow from amanha) = 0 then amanha := hoje + 2; end if;

  delete from public.atendimento where id is not null;
  delete from public.agendamento where id is not null;
  delete from public.paciente where id is not null;

  insert into public.bandeira (id, nome, logo) values (b, 'Farmácia Super Popular', 'src/assets/bandeiras/super-popular.png')
    on conflict (id) do update set nome = excluded.nome, logo = excluded.logo;
  insert into public.loja (id, bandeira_id, nome, endereco, cidade, uf, codigo_convite) values (l, b, 'Unidade Demonstração', 'Rua Exemplo, 100', 'Cidade Exemplo', 'SP', '[REMOVIDO]')
    on conflict (id) do update set nome = excluded.nome, endereco = excluded.endereco, cidade = excluded.cidade, uf = excluded.uf, codigo_convite = excluded.codigo_convite;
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

  insert into public.agendamento (loja_id, paciente_id, exame_id, data, hora, status) values
    (l, '00000000-0000-0000-0000-000000000c03', tsh, hoje - 12, '10:00', 'nao_compareceu'),
    (l, '00000000-0000-0000-0000-000000000c05', tsh, hoje - 40, '14:00', 'nao_compareceu'),
    (l, '00000000-0000-0000-0000-000000000c02', tsh, hoje - 8,  '15:30', 'cancelado');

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
