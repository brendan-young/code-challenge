import { Socket } from 'socket.io-client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Card, Row, Col } from 'antd';
import { StatusMessage } from '../../components';
import { ChatMessageList, ChatHeader, ChatInputBar } from './components';

interface Message {
  sender: string;
  text: string;
}

export default function Chat({ socket }: { socket: Socket }) {
  const [message, setMessage] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<string>('Connected to chat');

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
            height: '80vh'
          }}
          styles={{
            body: {
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }
          }}
        >
          <ChatHeader targetId={targetId} onHome={handleNavHome} />
          <StatusMessage status={status} />

          <ChatMessageList messages={messages} messagesEndRef={messagesEndRef} />

          <ChatInputBar message={message} onChange={setMessage} onSubmit={handleSubmitMessage} />
        </Card>
      </Col>
    </Row>
  );
}
