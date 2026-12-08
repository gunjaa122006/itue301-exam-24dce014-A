const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#e0ecff', color: '#1e40af', borderColor: '#93c5fd', accent: '#1d4ed8' },
  'in-transit': { backgroundColor: '#fef3c7', color: '#92400e', borderColor: '#fcd34d', accent: '#d97706' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#6b21a8', borderColor: '#d8b4fe', accent: '#7e22ce' },
  delivered: { backgroundColor: '#dcfce7', color: '#166534', borderColor: '#86efac', accent: '#15803d' },
  cancelled: { backgroundColor: '#e5e7eb', color: '#374151', borderColor: '#cbd5e1', accent: '#64748b' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusTheme = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;
  const pillStyle = {
    backgroundColor: statusTheme.backgroundColor,
    color: statusTheme.color,
    borderColor: statusTheme.borderColor,
  };

  return (
    <article
      className="parcel-card"
      style={{ borderLeftColor: statusTheme.accent }}
    >
      <div className="parcel-card-header">
        <div>
          <span className="tracking-label">Waybill / Tracking ID</span>
          <h3 className="tracking-id">{trackingId}</h3>
        </div>
        <div className="badge-group">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={pillStyle}>
            <span
              className="status-dot"
              style={{ backgroundColor: statusTheme.accent }}
            />
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-grid">
        <div className="parcel-field">
          <span className="field-label">Destination</span>
          <span className="field-value">{destinationCity}</span>
        </div>
        <div className="parcel-field">
          <span className="field-label">Weight</span>
          <span className="field-value">{weightKg} kg</span>
        </div>
        <div className="parcel-field">
          <span className="field-label">Service</span>
          <span className="field-value capitalize">{serviceType}</span>
        </div>
        <div className="parcel-field">
          <span className="field-label">Charge</span>
          <span className="field-value charge-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
