import { Socket } from 'socket.io-client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button, Input, Typography, Card, Row, Col } from 'antd';

const { Title, Text } = Typography;

interface Message {
  sender: string;
  text: string;
}

export default function Chat({ socket }: { socket: Socket }) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState('Connected to chat');

  const { userId: targetId } = useParams();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    socket.on('receive_message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('chat_ended', (payload?: { userId?: string }) => {
      if (payload?.userId === targetId) {
        setStatus('❌ The other user has left the chat');
      }
    });

    return () => {
      socket.off('receive_message');
      socket.off('chat_ended');
    };
  }, [socket, targetId]);

  // NOTE: System message renders twice due to react strict mode in dev
  useEffect(() => {
    setMessages((prev) => [
      ...prev,
      {
        sender: 'system',
        text: `👋 You and ${targetId} are now connected. Say hi!`
      }
    ]);
  }, []);

  const handleSubmitMessage = () => {
    if (!message.trim()) return;

    const newMsg: Message = { sender: 'me', text: message };
    setMessages((prev) => [...prev, newMsg]);

    socket.emit('send_message', {
      targetId,
      message
    });

    setMessage('');
  };

  const handleNavHome = () => {
    socket.disconnect();
    navigate('/');
  };

  return (
    <Row justify="center">
      <Col xs={24} sm={20} md={16} lg={12}>
        <Card
          style={{
            marginTop: '2rem',
            height: '80vh',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <Title level={4} style={{ margin: 0 }}>
              Chat with {targetId}
            </Title>
            <Button size="small" onClick={handleNavHome}>
              Home
            </Button>
          </div>

          <Text type="secondary">{status}</Text>

          {/* Message list */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              marginTop: '1rem',
              marginBottom: '1rem',
              paddingRight: 8
            }}
          >
            {messages.map((msg, i) => {
              const isMe = msg.sender === 'me';
              const isSystem = msg.sender === 'system';

              return (
                <div key={i}>
                  {isSystem ? (
                    <div style={{ textAlign: 'center', color: '#888', margin: '8px 0' }}>{msg.text}</div>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: isMe ? 'flex-end' : 'flex-start',
                        marginBottom: '0.5rem'
                      }}
                    >
                      <div
                        style={{
                          maxWidth: '70%',
                          padding: '0.6rem 1rem',
                          borderRadius: 16,
                          background: isMe ? '#1677ff' : '#f0f0f0'
                        }}
                      >
                        <Text style={{ color: isMe ? '#fff' : '#000' }}>{msg.text}</Text>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>

          {/* Message input */}
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <Input
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onPressEnter={handleSubmitMessage}
            />
            <Button type="primary" onClick={handleSubmitMessage}>
              Send
            </Button>
          </div>
        </Card>
      </Col>
    </Row>
  );
}
