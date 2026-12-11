-- Free plan: 5 AI tutor questions a day (was 10). Paid plans unchanged.
update public.ai_plan_limits set quick_per_day = 5 where plan = 'free';
