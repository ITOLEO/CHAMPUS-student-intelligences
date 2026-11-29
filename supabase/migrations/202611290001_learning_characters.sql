begin;
create table public.learning_character_results (
 user_id uuid primary key references public.profiles(user_id) on delete cascade,
 started_at timestamptz,
 completed_at timestamptz,
 character_name text check (character_name in ('Rabbit','Owl','Fox','Dolphin','Turtle','Eagle','Bee','Cat','Elephant','Octopus')),
 answers smallint[],
 attempt integer not null default 0,
 check ((completed_at is null and character_name is null) or (completed_at is not null and character_name is not null))
);
alter table public.learning_character_results enable row level security;
revoke all on public.learning_character_results from public, anon, authenticated;
grant select on public.learning_character_results to authenticated;
create policy own_character_result on public.learning_character_results for select to authenticated using (user_id=auth.uid() and public.active_workspace()='student');
create function public.start_learning_character_test() returns timestamptz language plpgsql security definer set search_path='' as $$
declare begun timestamptz;
begin
 if public.active_workspace()<>'student' then raise exception 'Student access required'; end if;
 insert into public.learning_character_results(user_id,started_at,attempt) values(auth.uid(),now(),1)
 on conflict(user_id) do update set started_at=now(),attempt=learning_character_results.attempt+1
 returning started_at into begun;
 return begun;
end $$;
create function public.finish_learning_character_test(responses smallint[]) returns text language plpgsql security definer set search_path='' as $$
declare started timestamptz; traits numeric[]; names text[]:=array['Rabbit','Owl','Fox','Dolphin','Turtle','Eagle','Bee','Cat','Elephant','Octopus'];
 profiles numeric[][]:=array[array[4,2,3,5,2],array[3,5,2,2,5],array[5,2,3,4,3],array[4,2,5,4,3],array[2,5,2,1,4],array[5,3,2,4,3],array[3,4,5,4,3],array[4,3,1,2,4],array[2,4,4,2,5],array[5,2,3,3,4]];
 best text; distance numeric; nearest numeric:=1e9; i integer; j integer;
begin
 if public.active_workspace()<>'student' then raise exception 'Student access required'; end if;
 select started_at into started from public.learning_character_results where user_id=auth.uid() and (completed_at is null or started_at>completed_at) for update;
 if started is null then raise exception 'Start the character test first'; end if;
 if now()>started+interval '30 minutes' then raise exception 'The 30-minute test has ended. Start again'; end if;
 if coalesce(array_length(responses,1),0)<>10 or array_ndims(responses)<>1 or array_position(responses,null) is not null then raise exception 'Answer all ten questions'; end if;
 for i in 1..10 loop if responses[i]<1 or responses[i]>5 then raise exception 'Answer range must be 1 to 5'; end if; end loop;
 traits:=array[]::numeric[];
 for i in 1..5 loop traits:=array_append(traits,(responses[i*2-1]+6-responses[i*2])::numeric/2); end loop;
 for i in 1..10 loop
  distance:=0;
  for j in 1..5 loop distance:=distance+power(profiles[i][j]-traits[j],2); end loop;
  if distance<nearest then nearest:=distance; best:=names[i]; end if;
 end loop;
 update public.learning_character_results set completed_at=now(),character_name=best,answers=responses where user_id=auth.uid();
 return best;
end $$;
revoke all on function public.start_learning_character_test() from public;
revoke all on function public.finish_learning_character_test(smallint[]) from public;
grant execute on function public.start_learning_character_test() to authenticated;
grant execute on function public.finish_learning_character_test(smallint[]) to authenticated;
commit;
