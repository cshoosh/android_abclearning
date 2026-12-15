-- Replace YOUR_PROJECT.analytics_PROPERTY_ID with the linked GA4 BigQuery dataset.
-- Set @start_date and @end_date as STRING query parameters in YYYYMMDD format.
-- Only opted-in installation activity is represented. Zero means no observed events.
WITH catalog AS (
  SELECT activity_id FROM UNNEST([
    'sound_detective', 'sort_pattern', 'more_less_same',
    'home', 'play', 'learn', 'tracing', 'animals', 'matching', 'colors_shapes',
    'mini_games', 'stickers', 'counting', 'animal_homes', 'memory', 'find_letter',
    'daily_adventure', 'animal_band', 'teach_lion', 'story_quest', 'story_maker', 'celebrate'
  ]) AS activity_id
), events AS (
  SELECT event_name, user_pseudo_id,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'activity_id') AS activity_id,
    (SELECT value.int_value FROM UNNEST(event_params) WHERE key = 'duration_seconds') AS seconds,
    (SELECT value.int_value FROM UNNEST(event_params) WHERE key = 'interaction_count') AS interactions
  FROM `YOUR_PROJECT.analytics_PROPERTY_ID.events_*`
  WHERE _TABLE_SUFFIX BETWEEN @start_date AND @end_date
), totals AS (
  SELECT activity_id,
    COUNTIF(event_name = 'activity_open') AS opens,
    COUNTIF(event_name = 'activity_resume') AS resumes,
    COUNT(DISTINCT IF(event_name IN ('activity_open', 'activity_resume'), user_pseudo_id, NULL)) AS installations,
    SUM(IF(event_name = 'activity_engagement', COALESCE(seconds, 0), 0)) AS foreground_seconds,
    COUNTIF(event_name = 'round_complete') AS rewarded_rounds,
    COUNTIF(event_name = 'activity_retry') AS retry_actions,
    COUNTIF(event_name = 'content_locked') AS locked_taps,
    COUNTIF(event_name = 'activity_exit' AND COALESCE(interactions, 0) = 0) AS exits_without_interaction
  FROM events GROUP BY activity_id
)
SELECT catalog.activity_id,
  COALESCE(opens, 0) AS opens, COALESCE(resumes, 0) AS resumes,
  COALESCE(installations, 0) AS installations, COALESCE(foreground_seconds, 0) AS foreground_seconds,
  COALESCE(rewarded_rounds, 0) AS rewarded_rounds, COALESCE(retry_actions, 0) AS retry_actions,
  COALESCE(locked_taps, 0) AS locked_taps, COALESCE(exits_without_interaction, 0) AS exits_without_interaction
FROM catalog LEFT JOIN totals USING (activity_id)
ORDER BY opens DESC, activity_id;

-- Per-game popularity: mini-game completions/retries use their own IDs; time is
-- recorded at the shared mini_games screen level and must not be assigned to a game.
WITH catalog AS (
  SELECT activity_id FROM UNNEST(['balloon_pop', 'animal_match', 'first_letter', 'color_pop',
    'shape_hunt', 'count_stars', 'animal_puzzle', 'letter_bubbles']) AS activity_id
), events AS (
  SELECT event_name,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'activity_id') AS activity_id
  FROM `YOUR_PROJECT.analytics_PROPERTY_ID.events_*`
  WHERE _TABLE_SUFFIX BETWEEN @start_date AND @end_date
)
SELECT catalog.activity_id, COUNTIF(event_name = 'mini_game_open') AS selections,
  COUNTIF(event_name = 'round_complete') AS rewarded_rounds,
  COUNTIF(event_name = 'activity_retry') AS retry_actions
FROM catalog LEFT JOIN events USING (activity_id)
GROUP BY catalog.activity_id ORDER BY selections DESC;
