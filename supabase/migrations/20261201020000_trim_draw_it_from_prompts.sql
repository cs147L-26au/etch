-- Drop the trailing "Draw it." from prompts. The seed screen's button already says "Draw it".

update public.prompts
set body = regexp_replace(body, '\s+Draw it\.$', '')
where is_active and body ~ '\s+Draw it\.$';
