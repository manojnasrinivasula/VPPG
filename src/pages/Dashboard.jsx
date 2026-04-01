import Header from '../components/Layout/Header';
import LivePulse from '../components/Dashboard/LivePulse';

export default function Dashboard() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <Header
        title="Pulse Detection"
        subtitle="Monitor your heart rate in real-time using video photoplethysmography"
      />
      <div style={{ padding: '24px' }}>
        <LivePulse />
      </div>
    </div>
  );
}
