-- REVIEW ONLY. Test on staging and back up before applying to production.
-- Live inspection found RLS enabled but no policies on this table.
begin;
alter table public.kpi_improvement_actions enable row level security;
grant select, insert on public.kpi_improvement_actions to authenticated;
create policy mvr_v3_rca_admin_read on public.kpi_improvement_actions for select to authenticated using ((select auth.uid()) is not null and (select private.is_admin()));
create policy mvr_v3_rca_admin_insert on public.kpi_improvement_actions for insert to authenticated with check ((select auth.uid()) is not null and (select private.is_admin()) and (machine_id is null or exists (select 1 from public.machines m where m.id=kpi_improvement_actions.machine_id and m.department_id=kpi_improvement_actions.department_id)));
commit;
-- No delete or update access is granted by this script. Run once only.
