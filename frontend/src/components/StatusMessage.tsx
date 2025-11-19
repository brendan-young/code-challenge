import { Typography } from 'antd';

const { Text } = Typography;

interface StatusMessageProps {
  status: string;
  connected?: boolean;
}

const StatusMessage = ({ status, connected }: StatusMessageProps) => {
  return (
    <div style={{ textAlign: 'center', marginTop: '1rem' }}>
      <Text type="secondary">{status}</Text>

      {connected && (
        <div style={{ marginTop: 8 }}>
          <Text type="success">✅ Connected! Redirecting...</Text>
        </div>
      )}
    </div>
  );
};

export default StatusMessage;
