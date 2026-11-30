BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

-- Capture the Portal's per-RPC header when the staff notification is first queued.
-- Its text becomes the details in both rendered formats on the first mail claim.
DO $migration$
DECLARE
 definition text;
 anchor constant text := $anchor$'Nguồn: '||(d->>'source_path')$anchor$;
 replacement constant text := $sql$
  (SELECT 'IP người gửi: ' || host(sender_ip::inet)
   FROM (SELECT nullif(current_setting('request.headers',true),'')::json ->> 'x-csat-sender-ip' AS sender_ip) source
   WHERE sender_ip ~ '^[0-9A-Fa-f:.]{2,45}$' AND pg_input_is_valid(sender_ip,'inet')),
  $sql$ || anchor;
BEGIN
 IF NOT EXISTS(SELECT FROM csat_internal.schema_migrations WHERE version='20261114_43') THEN RAISE EXCEPTION 'Apply migration 43 first'; END IF;
 IF EXISTS(SELECT FROM csat_internal.schema_migrations WHERE version='20261129_44') THEN RAISE EXCEPTION 'Migration 44 already applied'; END IF;
 definition:=pg_get_functiondef('csat_internal.queue_registration_notification()'::regprocedure);
 IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Unexpected registration notification definition'; END IF;
 EXECUTE replace(definition,anchor,replacement);
END $migration$;

INSERT INTO csat_internal.schema_migrations(version) VALUES('20261129_44');
COMMIT;
