import { Socket } from 'socket.io-client';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Card, Row, Col, Space } from 'antd';
import { UserOutlined, TeamOutlined } from '@ant-design/icons';
import { FormInputWithButton, HomeHeader } from './components';
import { StatusMessage } from '../../components';

export default function Home({ socket }: { socket: Socket }) {
  const [userId, setUserId] = useState<string>('');
  const [targetId, setTargetId] = useState<string>('');
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState<string>('');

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
      setTargetId('');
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
          <HomeHeader title="Wave Chat" desc="Enter your ID and connect with another user in real time" />
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            {/* User ID */}
            <FormInputWithButton
              label="Your User ID"
              placeholder="Enter your unique ID"
              prefix={<UserOutlined />}
              value={userId}
              onChange={setUserId}
              buttonText="Register ID"
              onButtonClick={handleUserIdSubmit}
              type="primary"
            />

            {/* Target ID */}
            <FormInputWithButton
              label="Connect to someone"
              placeholder="Enter another user's ID"
              prefix={<TeamOutlined />}
              value={targetId}
              onChange={setTargetId}
              buttonText="Connect"
              onButtonClick={handleTargetIdSubmit}
              type="default"
            />

            {/* Status */}
            <StatusMessage status={status} connected={connected} />
          </Space>
        </Card>
      </Col>
    </Row>
  );
}
