import { useState, useEffect } from 'react';
import {
  Clock,
  Heart,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Activity,
  Filter,
  Search,
} from 'lucide-react';
import Header from '../components/Layout/Header';
import { pulseAPI } from '../utils/api';
import { API_ENDPOINTS } from '../config/api';

export default function History() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, [page]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await pulseAPI.getHistory(page, 15);
      setData(res.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this reading?')) return;

    setDeleting(id);
    try {
      await pulseAPI.deleteReading(id);
      fetchHistory();
    } catch (error) {
      console.error('Failed to delete:', error);
      alert('Failed to delete reading');
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getQualityColor = (quality) => {
    switch (quality) {
      case 'HIGH':
        return { color: 'var(--color-success)', bg: 'var(--color-success-bg)' };
      case 'MED':
        return { color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' };
      default:
        return { color: 'var(--color-error)', bg: 'var(--color-error-bg)' };
    }
  };

  const exportToCSV = () => {
    if (!data?.readings?.length) return;

    const headers = ['Date', 'Time', 'BPM', 'Confidence', 'Quality', 'Method'];
    const rows = data.readings.map((r) => [
      formatDate(r.timestamp),
      formatTime(r.timestamp),
      r.bpm,
      `${Math.round(r.confidence * 100)}%`,
      r.quality,
      r.method,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulse-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToPDF = async () => {
    if (!data?.readings?.length) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(API_ENDPOINTS.PULSE_EXPORT_PDF, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('PDF export failed');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pulse-report-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('PDF export error:', error);
      alert('Failed to export PDF');
    }
  };

  const readings = data?.readings || [];
  const totalPages = data?.pages || 1;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <Header title="History" subtitle="View all your saved pulse readings" />

      <div style={{ padding: '24px' }}>
        {/* Header Actions */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              padding: '12px 20px',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Activity style={{ width: '18px', height: '18px', color: 'var(--color-primary)' }} />
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Total Readings:
              </span>
              <span style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>
                {data?.total || 0}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Search Button */}
            <button
              style={{
                padding: '10px 16px',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => e.target.style.borderColor = 'var(--color-primary)'}
              onMouseLeave={(e) => e.target.style.borderColor = 'var(--border-color)'}
            >
              <Search style={{ width: '18px', height: '18px', color: 'var(--text-muted)' }} />
              <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-secondary)' }}>
                Search
              </span>
            </button>

            {/* Filter Button */}
            <button
              style={{
                padding: '10px 16px',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => e.target.style.borderColor = 'var(--color-primary)'}
              onMouseLeave={(e) => e.target.style.borderColor = 'var(--border-color)'}
            >
              <Filter style={{ width: '18px', height: '18px', color: 'var(--text-muted)' }} />
              <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-secondary)' }}>
                Filter
              </span>
            </button>

            {/* Export CSV Button */}
            <button
              onClick={exportToCSV}
              disabled={readings.length === 0}
              style={{
                padding: '10px 20px',
                backgroundColor: readings.length > 0 ? 'var(--color-success)' : 'var(--bg-secondary)',
                color: readings.length > 0 ? 'white' : 'var(--text-muted)',
                border: 'none',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: readings.length > 0 ? 'pointer' : 'not-allowed',
                transition: 'all 0.15s ease',
                opacity: readings.length > 0 ? 1 : 0.5
              }}
              onMouseEnter={(e) => readings.length > 0 && (e.target.style.backgroundColor = '#059669')}
              onMouseLeave={(e) => readings.length > 0 && (e.target.style.backgroundColor = 'var(--color-success)')}
            >
              <Download style={{ width: '18px', height: '18px' }} />
              CSV
            </button>

            {/* Export PDF Button */}
            <button
              onClick={exportToPDF}
              disabled={readings.length === 0}
              style={{
                padding: '10px 20px',
                backgroundColor: readings.length > 0 ? 'var(--color-primary)' : 'var(--bg-secondary)',
                color: readings.length > 0 ? 'white' : 'var(--text-muted)',
                border: 'none',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: readings.length > 0 ? 'pointer' : 'not-allowed',
                transition: 'all 0.15s ease',
                opacity: readings.length > 0 ? 1 : 0.5
              }}
              onMouseEnter={(e) => readings.length > 0 && (e.target.style.backgroundColor = 'var(--color-primary-dark)')}
              onMouseLeave={(e) => readings.length > 0 && (e.target.style.backgroundColor = 'var(--color-primary)')}
            >
              <Download style={{ width: '18px', height: '18px' }} />
              PDF
            </button>
          </div>
        </div>

        {/* Table */}
        <div style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden'
        }}>
          {loading ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '400px'
            }}>
              <Loader2
                style={{
                  width: '40px',
                  height: '40px',
                  color: 'var(--color-primary)',
                  animation: 'spin 1s linear infinite'
                }}
              />
              <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>
                Loading history...
              </p>
            </div>
          ) : readings.length === 0 ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '400px',
              padding: '40px'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px'
              }}>
                <Heart style={{ width: '36px', height: '36px', color: 'var(--text-muted)' }} />
              </div>
              <p style={{
                fontSize: '16px',
                fontWeight: '600',
                color: 'var(--text-primary)',
                margin: 0
              }}>
                No readings yet
              </p>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                Start monitoring and save readings to see them here
              </p>
            </div>
          ) : (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--bg-secondary)' }}>
                      <th style={{
                        padding: '16px 20px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}>
                        Date & Time
                      </th>
                      <th style={{
                        padding: '16px 20px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}>
                        BPM
                      </th>
                      <th style={{
                        padding: '16px 20px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}>
                        Confidence
                      </th>
                      <th style={{
                        padding: '16px 20px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}>
                        Quality
                      </th>
                      <th style={{
                        padding: '16px 20px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}>
                        Method
                      </th>
                      <th style={{ width: '60px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {readings.map((reading) => {
                      const qualityStyle = getQualityColor(reading.quality);
                      return (
                        <tr
                          key={reading.id}
                          style={{ borderTop: '1px solid var(--border-color)' }}
                        >
                          <td style={{ padding: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{
                                width: '40px',
                                height: '40px',
                                backgroundColor: 'var(--bg-secondary)',
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                <Clock style={{ width: '18px', height: '18px', color: 'var(--text-muted)' }} />
                              </div>
                              <div>
                                <p style={{
                                  fontSize: '14px',
                                  fontWeight: '600',
                                  color: 'var(--text-primary)',
                                  margin: 0
                                }}>
                                  {formatDate(reading.timestamp)}
                                </p>
                                <p style={{
                                  fontSize: '13px',
                                  color: 'var(--text-muted)',
                                  margin: 0
                                }}>
                                  {formatTime(reading.timestamp)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                              <span style={{
                                fontSize: '24px',
                                fontWeight: '700',
                                color: 'var(--text-primary)'
                              }}>
                                {reading.bpm}
                              </span>
                              <span style={{
                                fontSize: '13px',
                                color: 'var(--text-muted)',
                                fontWeight: '500'
                              }}>
                                BPM
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{
                                width: '80px',
                                height: '6px',
                                backgroundColor: 'var(--border-color)',
                                borderRadius: 'var(--radius-full)',
                                overflow: 'hidden'
                              }}>
                                <div style={{
                                  height: '100%',
                                  width: `${reading.confidence * 100}%`,
                                  backgroundColor: qualityStyle.color,
                                  borderRadius: 'var(--radius-full)',
                                  transition: 'width 0.3s ease'
                                }} />
                              </div>
                              <span style={{
                                fontSize: '14px',
                                fontWeight: '600',
                                color: 'var(--text-secondary)'
                              }}>
                                {Math.round(reading.confidence * 100)}%
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '20px' }}>
                            <span style={{
                              display: 'inline-flex',
                              padding: '6px 12px',
                              backgroundColor: qualityStyle.bg,
                              color: qualityStyle.color,
                              fontSize: '13px',
                              fontWeight: '600',
                              borderRadius: 'var(--radius-md)'
                            }}>
                              {reading.quality}
                            </span>
                          </td>
                          <td style={{ padding: '20px' }}>
                            <span style={{
                              fontSize: '13px',
                              color: 'var(--text-secondary)',
                              fontFamily: 'monospace'
                            }}>
                              {reading.method}
                            </span>
                          </td>
                          <td style={{ padding: '20px' }}>
                            <button
                              onClick={() => handleDelete(reading.id)}
                              disabled={deleting === reading.id}
                              style={{
                                width: '36px',
                                height: '36px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: 'transparent',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: deleting === reading.id ? 'not-allowed' : 'pointer',
                                transition: 'all 0.15s ease'
                              }}
                              onMouseEnter={(e) => {
                                if (deleting !== reading.id) {
                                  e.target.style.backgroundColor = 'var(--color-error-bg)';
                                }
                              }}
                              onMouseLeave={(e) => {
                                e.target.style.backgroundColor = 'transparent';
                              }}
                              aria-label="Delete reading"
                            >
                              {deleting === reading.id ? (
                                <Loader2 style={{
                                  width: '18px',
                                  height: '18px',
                                  color: 'var(--color-error)',
                                  animation: 'spin 1s linear infinite'
                                }} />
                              ) : (
                                <Trash2 style={{ width: '18px', height: '18px', color: 'var(--color-error)' }} />
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '20px',
                  borderTop: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-secondary)'
                }}>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
                    Page {page} of {totalPages}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      style={{
                        width: '36px',
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: page === 1 ? 'var(--bg-primary)' : 'var(--bg-surface)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        cursor: page === 1 ? 'not-allowed' : 'pointer',
                        opacity: page === 1 ? 0.5 : 1,
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => page > 1 && (e.target.style.borderColor = 'var(--color-primary)')}
                      onMouseLeave={(e) => page > 1 && (e.target.style.borderColor = 'var(--border-color)')}
                    >
                      <ChevronLeft style={{ width: '18px', height: '18px', color: 'var(--text-secondary)' }} />
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      style={{
                        width: '36px',
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: page === totalPages ? 'var(--bg-primary)' : 'var(--bg-surface)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        cursor: page === totalPages ? 'not-allowed' : 'pointer',
                        opacity: page === totalPages ? 0.5 : 1,
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => page < totalPages && (e.target.style.borderColor = 'var(--color-primary)')}
                      onMouseLeave={(e) => page < totalPages && (e.target.style.borderColor = 'var(--border-color)')}
                    >
                      <ChevronRight style={{ width: '18px', height: '18px', color: 'var(--text-secondary)' }} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
