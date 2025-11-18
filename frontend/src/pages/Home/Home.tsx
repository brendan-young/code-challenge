import { Socket } from 'socket.io-client';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button, Input, Typography, Card, Row, Col, Space } from 'antd';
import { UserOutlined, TeamOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function Home({ socket }: { socket: Socket }) {
  const [userId, setUserId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    socket.on('connect', () => {
      setStatus('🟢 Connected to server');
    });

    socket.on('user_not_found', () => {
      setStatus('❌ User not found or offline');
    });

    socket.on('user_busy', () => {
      setStatus('❌ User is already in another chat');
    });

    socket.on('start_chat', (targetId: string) => {
      setConnected(true);
      navigate(`/chat/${targetId}`);
    });

    return () => {
      socket.off('connect');
      socket.off('start_chat');
      socket.off('user_not_found');
      socket.off('user_busy');
    };
  }, [socket, navigate]);

  const handleUserIdSubmit = () => {
    socket.emit('register', userId);
    setStatus(`Registered as "${userId}"`);
  };

  const handleTargetIdSubmit = () => {
    if (!userId.trim()) {
      setStatus('❌ Enter your User ID first');
      return;
    }

    if (!targetId.trim()) {
      setStatus('❌ Enter a target ID');
      return;
    }

    socket.emit('connect_request', targetId);
    setStatus(`Connecting to "${targetId}"...`);
  };

  return (
    <Row justify="center" style={{ marginTop: '5rem' }}>
      <Col xs={22} sm={18} md={12} lg={8}>
        <Card
          style={{
            padding: '2rem',
            borderRadius: 12,
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <Title level={3} data-testid="txt__welcome">
              Wave Chat
            </Title>
            <Text type="secondary">Enter your ID and connect with another user in real time</Text>
          </div>

          <Space direction="vertical" style={{ width: '100%' }} size="large">
            {/* User ID */}
            <div>
              <Text strong>Your User ID</Text>
              <Input
                placeholder="Enter your unique ID"
                prefix={<UserOutlined />}
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                style={{ marginTop: 6 }}
              />
              <Button type="primary" block onClick={handleUserIdSubmit} style={{ marginTop: 8 }}>
                Register ID
              </Button>
            </div>

            {/* Target ID */}
            <div>
              <Text strong>Connect to someone</Text>
              <Input
                placeholder="Enter another user's ID"
                prefix={<TeamOutlined />}
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                style={{ marginTop: 6 }}
              />
              <Button block onClick={handleTargetIdSubmit} style={{ marginTop: 8 }}>
                Connect
              </Button>
            </div>

            {/* Status */}
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <Text type="secondary">{status}</Text>
              {connected && (
                <div style={{ marginTop: 8 }}>
                  <Text type="success">✅ Connected! Redirecting...</Text>
                </div>
              )}
            </div>
          </Space>
        </Card>
      </Col>
    </Row>
  );
}
