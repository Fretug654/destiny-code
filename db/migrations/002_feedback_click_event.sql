-- Allow the anonymous feedback_click event from footer / terms / receipt contact links.
-- Required because 001 constrained event_name with a CHECK list.

ALTER TABLE anonymous_analytics_events
  DROP CONSTRAINT IF EXISTS anonymous_analytics_events_event_name_check;

ALTER TABLE anonymous_analytics_events
  ADD CONSTRAINT anonymous_analytics_events_event_name_check
  CHECK (event_name IN (
    'page_view',
    'calculation_completed',
    'section_viewed',
    'tarot_used',
    'yearly_forecast_used',
    'share_clicked',
    'paywall_viewed',
    'checkout_started',
    'purchase_completed',
    'feedback_click'
  ));
