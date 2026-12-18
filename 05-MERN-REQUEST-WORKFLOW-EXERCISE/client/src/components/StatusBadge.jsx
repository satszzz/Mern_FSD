const StatusBadge = ({ status }) => {
  const normalized = String(status || '').toUpperCase();
  return <span className={`badge badge-${normalized.toLowerCase()}`}>{normalized}</span>;
};

export default StatusBadge;
