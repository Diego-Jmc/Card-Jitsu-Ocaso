create table public.ocaso_rooms (
 code text primary key,
 state jsonb not null,
 version integer not null,
 expires bigint not null
);
alter table public.ocaso_rooms enable row level security;
revoke all on public.ocaso_rooms from anon, authenticated;
grant select,insert,update,delete on public.ocaso_rooms to service_role;
create index on public.ocaso_rooms(expires);
create function public.ocaso_cleanup() returns trigger language plpgsql as $$
begin
 delete from public.ocaso_rooms where expires < extract(epoch from now())*1000;
 return null;
end;
$$;
create trigger cleanup after insert on public.ocaso_rooms for each statement execute function public.ocaso_cleanup();
