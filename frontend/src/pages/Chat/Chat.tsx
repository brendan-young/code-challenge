import { Socket } from 'socket.io-client';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';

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

    socket.on('chat_ended', () => {
      setStatus('The other user left the chat');
      navigate('/');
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
      <div>
        <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} />
        <button onClick={handleSubmitMessage}>Submit Message</button>
      </div>
      {messages.map((message, i) => {
        return (
          <div key={i}>
            {message.sender} + {message.text}
          </div>
        );
      })}
      <button onClick={handleNavHome}>HOME</button>
    </div>
  );
}
