-- Run in Supabase SQL editor. All day/week boundaries are UTC.
create table if not exists public.aura_visit_days (
 league_id uuid not null references public.leagues(id) on delete cascade,
 player_id uuid not null references public.profiles(id) on delete cascade,
 visit_day date not null,
 primary key(league_id,player_id,visit_day)
);
alter table public.aura_visit_days enable row level security;
revoke all on public.aura_visit_days from anon, authenticated;
create or replace function public.claim_funny_achievements(p_league uuid)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=auth.uid(); today date:=(now() at time zone 'UTC')::date; last_day date; b record; losses integer:=0; own_score integer; other_score integer; names text[]:=array[]::text[];
begin
if u is null or not exists(select 1 from memberships where league_id=p_league and user_id=u) then return; end if;
perform pg_advisory_xact_lock(hashtext(p_league::text),hashtext(u::text));
select max(visit_day) into last_day from aura_visit_days where league_id=p_league and player_id=u;
if last_day is not null and today-last_day>=7 then names:=array_append(names,'Certified NPC'); end if;
insert into aura_visit_days values(p_league,u,today) on conflict do nothing;
if (select count(*) from court_cases where league_id=p_league and player_id=u and state='rejected')>=5 then names:=array_append(names,'Professional Capper'); end if;
if exists(select 1 from court_cases where league_id=p_league and player_id=u and state='approved' group by (created_at at time zone 'UTC')::date having count(*)>=3) then names:=array_append(names,'Let Him Cook'); end if;
if (select count(*) from court_votes v join court_cases c on c.id=v.case_id where c.league_id=p_league and v.voter_id=u and not v.approve and c.state='rejected')>=10 then names:=array_append(names,'Certified Hater'); end if;
if exists(select 1 from aura_awards where league_id=p_league and player_id=u group by date_trunc('week',created_at at time zone 'UTC') having sum(points)>=500) then names:=array_append(names,'Main Character Syndrome'); end if;
if exists(select 1 from aura_fumbles where league_id=p_league and player_id=u and status='approved' group by (resolved_at at time zone 'UTC')::date having count(*)>=3) then names:=array_append(names,'Built Incorrectly'); end if;
if exists(select 1 from aura_fumbles where league_id=p_league and player_id=u and status='approved' and nullif(trim(dispute_reason),'') is not null) then names:=array_append(names,'Your Honor, I''m Cooked'); end if;
if (select count(*) from aura_fumbles where league_id=p_league and player_id=u and status='rejected' and nullif(trim(dispute_reason),'') is not null)>=5 then names:=array_append(names,'Clean Getaway'); end if;
if exists(select 1 from memberships where league_id=p_league and user_id=u and joined_at<=now()-interval '100 days') then names:=array_append(names,'Jurassic Aura'); end if;
if coalesce((select sum(points) from aura_awards where league_id=p_league and player_id=u),0)>=10000 then names:=array_append(names,'Aura Millionaire'); end if;
for b in select * from aura_battle_scores(p_league) where status='completed' and (challenger_id=u or opponent_id=u) order by ends_at,battle_id loop
 own_score:=case when b.challenger_id=u then b.challenger_score else b.opponent_score end;
 other_score:=case when b.challenger_id=u then b.opponent_score else b.challenger_score end;
 if b.winner_id=u then
 if own_score-other_score=1 then names:=array_append(names,'Sneaky Little Rat'); end if;
 if losses>=5 then names:=array_append(names,'Somehow Still Alive'); end if;
 if exists(select 1 from aura_achievements where league_id=p_league and player_id=u and badge in ('Certified Goofball','Professional Fumbler','Not Guilty','Comeback King','Aura Survivor') and (unlocked_at at time zone 'UTC')::date=(b.ends_at at time zone 'UTC')::date) then names:=array_append(names,'Clown of the Crown'); end if;
 losses:=0;
 elsif b.winner_id is not null then
 losses:=losses+1;
 if own_score=0 then names:=array_append(names,'Bro Thought He Cooked'); end if;
 if other_score-own_score>=250 then names:=array_append(names,'Aura Funeral'); end if;
 else losses:=0; end if;
end loop;
insert into aura_achievements(league_id,player_id,badge) select p_league,u,n from unnest(names) n on conflict do nothing;
end $$;
revoke all on function public.claim_funny_achievements(uuid) from public,anon;
grant execute on function public.claim_funny_achievements(uuid) to authenticated;
