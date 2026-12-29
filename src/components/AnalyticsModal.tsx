import React from 'react';
import { AudienceInsightsModal, AudienceInsightsModalProps } from './AudienceInsightsModal';

export interface AnalyticsModalProps extends AudienceInsightsModalProps {}

/**
 * AnalyticsModal component provides creator analytics using Recharts:
 * - Watch time trajectory (daily & cumulative hours)
 * - Audience retention curve (0:00 to video end with benchmarks)
 * - Viewer geographic distribution (regional & international breakdowns)
 * - 'Export Data' CSV button for watch time & geographic telemetry
 */
export const AnalyticsModal: React.FC<AnalyticsModalProps> = (props) => {
  return <AudienceInsightsModal {...props} />;
};

export default AnalyticsModal;
