import { Socket } from 'socket.io-client';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button, Input } from 'antd';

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

  useEffect(() => {
    // listen for incoming messages
    socket.on('receive_message', (msg: Message) => {
      console.log(msg);

      setMessages((prev) => [...prev, msg]);
    });

    socket.on('chat_ended', (payload?: { userId?: string }) => {
      // Only update if the user who disconnected is the one we were chatting with
      if (payload?.userId === targetId) {
        setStatus('❌ The other user left the chat');
      }
    });

    return () => {
      socket.off('receive_message');
      socket.off('chat_ended');
    };
  }, [socket]);

  const handleSubmitMessage = () => {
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
    <div>
      {status}
      <Button type="default" onClick={handleNavHome}>
        HOME
      </Button>
      <div>
        {messages.map((message, i) => {
          return (
            <div key={i}>
              {message.sender === 'other' && (
                <div style={{ display: 'flex' }}>
                  {message.sender} + {message.text}
                </div>
              )}
              {message.sender === 'me' && (
                <>
                  {message.sender} + {message.text}
                </>
              )}
            </div>
          );
        })}
      </div>
      <div>
        <Input type="text" value={message} onChange={(e) => setMessage(e.target.value)} />
        <Button type="primary" onClick={handleSubmitMessage}>
          Submit Message
        </Button>
      </div>
    </div>
  );
}
