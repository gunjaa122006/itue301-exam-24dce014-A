import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const NEXT_STATUSES = ['in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { customer, token } = useAuth();
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setFeedback('');
    setIsError(false);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIsError(true);
        setFeedback(data.message || 'Status update failed.');
        return;
      }
      setFeedback(`Updated parcel ${data.parcel.trackingId} to "${data.parcel.status}".`);
      setParcelId('');
    } catch {
      setIsError(true);
      setFeedback('Unable to contact server.');
    }
  };

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1 className="page-title">Delivery Agent Panel</h1>
        <p className="page-subtitle">
          Signed in as <strong>{customer?.name || 'Delivery Agent'}</strong>. Use this workspace to
          advance parcel delivery milestones forward in sequence: booked → in-transit →
          out-for-delivery → delivered.
        </p>

        {feedback && (
          <div className={`alert ${isError ? 'alert-error' : 'alert-success'}`}>{feedback}</div>
        )}

        <form onSubmit={handleStatusUpdate} className="form">
          <div className="form-group">
            <label htmlFor="parcelId">Tracking ID or MongoDB _id</label>
            <input
              id="parcelId"
              type="text"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              placeholder="e.g. SP17967202264701564 or 24-char MongoDB _id"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="nextStatus">Next Status</label>
            <select
              id="nextStatus"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              {NEXT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary">
            Update Parcel Status
          </button>
        </form>
      </div>
    </section>
  );
}
