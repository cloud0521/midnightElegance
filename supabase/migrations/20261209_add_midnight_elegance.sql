-- Register an independent demo invitation without overwriting an existing client.
insert into public.weddings (slug, couple_names, wedding_date, template_id, status)
values ('midnight-elegance', 'Eve & Ray', '2027-12-18T15:30:00+08:00', 'midnight-elegance', 'active')
on conflict (slug) do nothing;
