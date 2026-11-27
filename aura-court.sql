BEGIN;
CREATE TABLE public.court_cases (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 league_id uuid NOT NULL REFERENCES public.leagues(id) ON DELETE CASCADE,
 player_id uuid NOT NULL REFERENCES auth.users(id),
 title text NOT NULL CHECK(char_length(title) BETWEEN 1 AND 200),
 eligible uuid[] NOT NULL,
 state text NOT NULL DEFAULT 'open' CHECK(state IN ('open','approved','rejected')),
 awarded integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.court_votes (
 case_id uuid NOT NULL REFERENCES public.court_cases(id) ON DELETE CASCADE,
 voter_id uuid NOT NULL REFERENCES auth.users(id),
 approve boolean NOT NULL,
 points integer NOT NULL CHECK(points BETWEEN 0 AND 100),
 PRIMARY KEY(case_id,voter_id),
 CHECK((approve AND points>=1) OR (NOT approve AND points=0))
);
ALTER TABLE public.court_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.court_votes ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.court_cases,public.court_votes TO authenticated;
CREATE POLICY court_read ON public.court_cases FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.memberships m WHERE m.league_id=court_cases.league_id AND m.user_id=auth.uid()));
CREATE POLICY votes_read ON public.court_votes FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.court_cases c WHERE c.id=court_votes.case_id));
CREATE FUNCTION public.court_submit(p_league uuid,p_title text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE v_id uuid; v_eligible uuid[];
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.memberships WHERE league_id=p_league AND user_id=auth.uid()) THEN RAISE EXCEPTION 'Join league first'; END IF;
 SELECT coalesce(array_agg(user_id),'{}'::uuid[]) INTO v_eligible FROM public.memberships WHERE league_id=p_league AND user_id<>auth.uid();
 IF cardinality(v_eligible)=0 THEN RAISE EXCEPTION 'At least one other member must join first'; END IF;
 INSERT INTO public.court_cases(league_id,player_id,title,eligible) VALUES(p_league,auth.uid(),trim(p_title),v_eligible) RETURNING id INTO v_id;
 RETURN v_id;
END $$;
CREATE FUNCTION public.court_vote(p_case uuid,p_approve boolean,p_points integer) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE c public.court_cases%ROWTYPE; yes_count integer; no_count integer; total integer; reward integer;
BEGIN
 SELECT * INTO c FROM public.court_cases WHERE id=p_case FOR UPDATE;
 IF NOT FOUND OR auth.uid() IS NULL OR c.state<>'open' OR NOT(auth.uid()=ANY(c.eligible)) OR NOT EXISTS(SELECT 1 FROM public.memberships WHERE league_id=c.league_id AND user_id=auth.uid()) THEN RAISE EXCEPTION 'Not eligible or voting closed'; END IF;
 INSERT INTO public.court_votes VALUES(p_case,auth.uid(),p_approve,CASE WHEN p_approve THEN p_points ELSE 0 END);
 SELECT count(*) FILTER(WHERE approve),count(*) FILTER(WHERE NOT approve),round(avg(points) FILTER(WHERE approve))::integer INTO yes_count,no_count,reward FROM public.court_votes WHERE case_id=p_case;
 total:=cardinality(c.eligible);
 IF yes_count>total/2 THEN
 UPDATE public.court_cases SET state='approved',awarded=reward WHERE id=p_case;
 INSERT INTO public.aura_awards(league_id,player_id,points,reason) VALUES(c.league_id,c.player_id,reward,c.title);
 ELSIF no_count>=(total+1)/2 THEN
 UPDATE public.court_cases SET state='rejected' WHERE id=p_case;
 END IF;
END $$;
CREATE FUNCTION public.court_roster(p_league uuid) RETURNS TABLE(player_id uuid,display_name text,points bigint) LANGUAGE sql SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT m.user_id,coalesce(p.display_name,'Unnamed player'),coalesce((SELECT sum(a.points) FROM public.aura_awards a WHERE a.league_id=p_league AND a.player_id=m.user_id),0)
 FROM public.memberships m LEFT JOIN public.profiles p ON p.id=m.user_id
 WHERE m.league_id=p_league AND EXISTS(SELECT 1 FROM public.memberships mine WHERE mine.league_id=p_league AND mine.user_id=auth.uid())
 ORDER BY 3 DESC,2;
$$;
REVOKE ALL ON FUNCTION public.court_submit(uuid,text),public.court_vote(uuid,boolean,integer),public.court_roster(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.court_submit(uuid,text),public.court_vote(uuid,boolean,integer),public.court_roster(uuid) TO authenticated;
ALTER PUBLICATION supabase_realtime ADD TABLE public.court_cases,public.court_votes,public.aura_awards;
COMMIT;