import { getStatusBadgeConfig } from '../utils/helpers';

/**
 * StatusBadge – professional, self-developed tracking chip for report/claim status.
 * Props:
 *   status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'CLOSED' | 'EXPIRED' | ...
 */
export default function StatusBadge({ status }) {
  if (!status) return null;
  const config = getStatusBadgeConfig(status);

  return (
    <span className={config.className}>
      {config.dot && <span className={config.dot} />}
      {config.icon && <i className={config.icon} />}
      <span>{config.label}</span>
    </span>
  );
}
