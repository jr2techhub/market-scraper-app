import { useState, useEffect } from 'react';
import { Globe, CheckCircle, AlertTriangle, XCircle, Clock, Plus, Trash2, RefreshCw, Zap } from 'lucide-react';
import { scrapingDataService } from '../services/scrapingDataService';
import { useAuth } from '../context/AuthContext';
import './TargetsView.scss';

const TargetsView = ({ loading: parentLoading }) => {
  const { user } = useAuth();
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', url: '' });
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    loadTargets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const loadTargets = async () => {
    try {
      const result = await scrapingDataService.getTargetPerformance(user?.id);
      setTargets(result);
    } catch (error) {
      console.error('Failed to load targets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const created = await scrapingDataService.createTarget(user?.id, formData);
      setTargets((prev) => [...prev, created]);
      setFormData({ name: '', url: '' });
      setShowForm(false);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (targetId) => {
    if (!window.confirm('Remove this target? This cannot be undone.')) return;
    setBusyId(targetId);
    try {
      await scrapingDataService.deleteTarget(user?.id, targetId);
      setTargets((prev) => prev.filter((t) => t.id !== targetId));
    } catch (error) {
      console.error('Failed to delete target:', error);
    } finally {
      setBusyId(null);
    }
  };

  const handleScrape = async (targetId) => {
    setBusyId(targetId);
    try {
      const updated = await scrapingDataService.runScrape(user?.id, targetId);
      setTargets((prev) => prev.map((t) => (t.id === targetId ? updated : t)));
    } catch (error) {
      console.error('Failed to run scrape:', error);
    } finally {
      setBusyId(null);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle size={16} className="status-active" />;
      case 'warning':
        return <AlertTriangle size={16} className="status-warning" />;
      case 'error':
        return <XCircle size={16} className="status-error" />;
      default:
        return <Clock size={16} className="status-pending" />;
    }
  };

  if (parentLoading || loading) {
    return (
      <div className="targets-view loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="targets-view">
      <div className="page-header with-actions">
        <div>
          <h1 className="page-title">Scraping Targets</h1>
          <p className="page-subtitle">Manage and monitor your target websites</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={loadTargets}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            <Plus size={16} /> Add Target
          </button>
        </div>
      </div>

      {showForm && (
        <form className="target-form" onSubmit={handleCreate}>
          {formError && <div className="error-message">{formError}</div>}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="target-name">Name</label>
              <input
                id="target-name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="My Store"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="target-url">URL / Domain</label>
              <input
                id="target-url"
                type="text"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="example.com"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Adding...' : 'Add Target'}
            </button>
          </div>
        </form>
      )}

      {targets.length === 0 ? (
        <div className="empty-state">
          <Globe size={40} />
          <h3>No targets yet</h3>
          <p>Add your first website to start scraping data.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Add Target
          </button>
        </div>
      ) : (
        <div className="targets-table-container">
          <table className="targets-table">
            <thead>
              <tr>
                <th>Target</th>
                <th>Status</th>
                <th>Requests</th>
                <th>Success Rate</th>
                <th>Avg Response</th>
                <th>Last Scrape</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {targets.map((target) => (
                <tr key={target.id}>
                  <td>
                    <div className="target-info">
                      <div className="target-icon">
                        <Globe size={20} />
                      </div>
                      <div className="target-details">
                        <span className="target-name">{target.name}</span>
                        <span className="target-url">{target.url}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="status-badge">
                      {getStatusIcon(target.status)}
                      <span>{target.status}</span>
                    </div>
                  </td>
                  <td>{Number(target.requests).toLocaleString()}</td>
                  <td>
                    <div className="success-rate-bar">
                      <div
                        className="rate-fill"
                        style={{
                          width: `${target.successRate}%`,
                          backgroundColor: target.successRate >= 90 ? '#10b981' : target.successRate >= 70 ? '#f59e0b' : '#ef4444'
                        }}
                      ></div>
                      <span>{target.successRate}%</span>
                    </div>
                  </td>
                  <td>{target.avgResponseTime}s</td>
                  <td>{new Date(target.lastScrape).toLocaleString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-icon btn-scrape"
                        onClick={() => handleScrape(target.id)}
                        disabled={busyId === target.id}
                        title="Run scrape now"
                      >
                        {busyId === target.id ? <RefreshCw size={14} className="spin" /> : <Zap size={14} />}
                        <span>Scrape</span>
                      </button>
                      <button
                        className="btn-icon btn-delete"
                        onClick={() => handleDelete(target.id)}
                        disabled={busyId === target.id}
                        title="Delete target"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TargetsView;
