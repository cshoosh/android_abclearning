-- Replace YOUR_PROJECT.analytics_PROPERTY_ID. STRING parameters YYYYMMDD:
-- @start_date = first cohort date; @cohort_end_date = last cohort date;
-- @observation_end_date must include 7 full days after the last cohort date.
-- These are observed installation cohorts, not child identities or install cohorts.
WITH active_days AS (
  SELECT DISTINCT user_pseudo_id, PARSE_DATE('%Y%m%d', event_date) AS day
  FROM `YOUR_PROJECT.analytics_PROPERTY_ID.events_*`
  WHERE _TABLE_SUFFIX BETWEEN @start_date AND @observation_end_date
    AND event_name IN ('activity_open', 'activity_resume') AND user_pseudo_id IS NOT NULL
), first_observed AS (
  SELECT user_pseudo_id, MIN(day) AS cohort_day FROM active_days GROUP BY user_pseudo_id
), eligible AS (
  SELECT * FROM first_observed
  WHERE cohort_day <= PARSE_DATE('%Y%m%d', @cohort_end_date)
    AND DATE_ADD(cohort_day, INTERVAL 7 DAY) <= PARSE_DATE('%Y%m%d', @observation_end_date)
), returns AS (
  SELECT eligible.user_pseudo_id, cohort_day,
    COUNTIF(DATE_DIFF(active_days.day, cohort_day, DAY) = 1) > 0 AS returned_d1,
    COUNTIF(DATE_DIFF(active_days.day, cohort_day, DAY) = 7) > 0 AS returned_d7
  FROM eligible JOIN active_days USING (user_pseudo_id)
  GROUP BY eligible.user_pseudo_id, cohort_day
)
SELECT cohort_day, COUNT(*) AS observed_installations,
  SAFE_DIVIDE(COUNTIF(returned_d1), COUNT(*)) AS day_1_retention,
  SAFE_DIVIDE(COUNTIF(returned_d7), COUNT(*)) AS day_7_retention
FROM returns GROUP BY cohort_day ORDER BY cohort_day;
