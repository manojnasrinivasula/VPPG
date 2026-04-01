import { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Activity, TrendingUp, TrendingDown, Hash, Loader2, Calendar, BarChart3 } from 'lucide-react';
import Header from '../components/Layout/Header';
import { pulseAPI } from '../utils/api';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await pulseAPI.getAnalytics(days);
        setData(res.data);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [days]);

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <Header title="Analytics" subtitle="View your heart rate trends and statistics" />
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '400px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <Loader2
              style={{
                width: '40px',
                height: '40px',
                color: 'var(--color-primary)',
                animation: 'spin 1s linear infinite'
              }}
            />
            <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>
              Loading analytics...
            </p>
          </div>
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const chartData = (data?.chart_data || []).map((item) => ({
    ...item,
    date: formatDate(item.timestamp),
    time: formatTime(item.timestamp),
  }));

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <Header title="Analytics" subtitle="View your heart rate trends and statistics" />

      <div style={{ padding: '24px' }}>
        {/* Time Range Selector */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar style={{ width: '18px', height: '18px', color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
              Time range:
            </span>
          </div>
          <div style={{
            display: 'flex',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '4px',
            gap: '4px'
          }}>
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                style={{
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  backgroundColor: days === d ? 'var(--color-primary)' : 'transparent',
                  color: days === d ? 'white' : 'var(--text-secondary)'
                }}
              >
                {d} days
              </button>
            ))}
          </div>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px',
          marginBottom: '24px'
        }} className="stats-grid">
          <style>{`
            @media (min-width: 1024px) {
              .stats-grid { grid-template-columns: repeat(4, 1fr) !important; }
            }
          `}</style>
          <StatCard
            icon={Activity}
            label="Average BPM"
            value={stats.avg_bpm || '--'}
            color="var(--color-primary)"
            trend={stats.avg_bpm ? '+2.5%' : null}
            trendUp={true}
          />
          <StatCard
            icon={TrendingDown}
            label="Minimum BPM"
            value={stats.min_bpm || '--'}
            color="var(--color-success)"
            description="Lowest recorded"
          />
          <StatCard
            icon={TrendingUp}
            label="Maximum BPM"
            value={stats.max_bpm || '--'}
            color="var(--color-error)"
            description="Highest recorded"
          />
          <StatCard
            icon={Hash}
            label="Total Readings"
            value={stats.total_readings || 0}
            color="var(--color-warning)"
            description={`Last ${days} days`}
          />
        </div>

        {/* Main Chart */}
        <div style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                backgroundColor: 'var(--color-primary-bg)',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <BarChart3 style={{ width: '20px', height: '20px', color: 'var(--color-primary)' }} />
              </div>
              <div>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: 'var(--text-primary)',
                  margin: 0
                }}>
                  Heart Rate Over Time
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                  Your BPM readings for the selected period
                </p>
              </div>
            </div>
          </div>

          <div style={{ padding: '24px' }}>
            {chartData.length === 0 ? (
              <div style={{
                height: '350px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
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
                  <Activity style={{ width: '36px', height: '36px', color: 'var(--text-muted)' }} />
                </div>
                <p style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: 'var(--text-primary)',
                  margin: 0
                }}>
                  No data yet
                </p>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                  Start monitoring to see your trends
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorBpm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-color)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    stroke="var(--text-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    stroke="var(--text-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    domain={['dataMin - 10', 'dataMax + 10']}
                    dx={-10}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '12px',
                      boxShadow: 'var(--shadow-lg)',
                      padding: '12px 16px'
                    }}
                    formatter={(value) => [`${value} BPM`, 'Heart Rate']}
                    labelFormatter={(_, payload) => {
                      if (payload && payload[0]) {
                        return `${payload[0].payload.date} at ${payload[0].payload.time}`;
                      }
                      return '';
                    }}
                    labelStyle={{ color: 'var(--text-secondary)', marginBottom: '4px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bpm"
                    stroke="var(--color-primary)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorBpm)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Confidence Chart */}
        {chartData.length > 0 && (
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            marginTop: '24px'
          }}>
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                backgroundColor: 'var(--color-success-bg)',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <TrendingUp style={{ width: '20px', height: '20px', color: 'var(--color-success)' }} />
              </div>
              <div>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: 'var(--text-primary)',
                  margin: 0
                }}>
                  Signal Quality
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                  Reading confidence over time
                </p>
              </div>
            </div>

            <div style={{ padding: '24px' }}>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-color)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    stroke="var(--text-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    stroke="var(--text-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 1]}
                    tickFormatter={(v) => `${Math.round(v * 100)}%`}
                    dx={-10}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '12px',
                      boxShadow: 'var(--shadow-lg)',
                      padding: '12px 16px'
                    }}
                    formatter={(value) => [`${Math.round(value * 100)}%`, 'Confidence']}
                  />
                  <Line
                    type="monotone"
                    dataKey="confidence"
                    stroke="var(--color-success)"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, trend, trendUp, description }) {
  return (
    <div style={{
      backgroundColor: 'var(--bg-surface)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-xl)',
      padding: '20px',
      transition: 'all 0.2s ease'
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`
        }}>
          <Icon style={{ width: '24px', height: '24px', color }} />
        </div>
        {trend && (
          <span style={{
            fontSize: '12px',
            fontWeight: '600',
            color: trendUp ? 'var(--color-success)' : 'var(--color-error)',
            backgroundColor: trendUp ? 'var(--color-success-bg)' : 'var(--color-error-bg)',
            padding: '4px 8px',
            borderRadius: 'var(--radius-full)'
          }}>
            {trend}
          </span>
        )}
      </div>
      <div style={{ marginTop: '16px' }}>
        <p style={{
          fontSize: '13px',
          fontWeight: '500',
          color: 'var(--text-muted)',
          margin: 0
        }}>
          {label}
        </p>
        <p style={{
          fontSize: '28px',
          fontWeight: '700',
          color: 'var(--text-primary)',
          margin: '4px 0 0 0',
          letterSpacing: '-0.02em'
        }}>
          {value}
        </p>
        {description && (
          <p style={{
            fontSize: '12px',
            color: 'var(--text-muted)',
            margin: '4px 0 0 0'
          }}>
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
