import { Socket } from 'socket.io-client';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

export default function Home({ socket }: { socket: Socket }) {
  const [userId, setUserId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    // listen for events from backend
    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      setStatus('Connected to server');
    });

    socket.on('start_chat', (targetId: string) => {
      console.log('Chat started:', targetId);
      setConnected(true);
      setStatus(`Connected to user ${targetId}`);
      navigate(`/chat/${targetId}`);
    });

    socket.on('user_not_found', () => {
      setStatus('User not found or not connected');
    });

    return () => {
      socket.off('connect');
      socket.off('start_chat');
      socket.off('user_not_found');
    };
  }, [socket, targetId]);

  const handleUserIdSubmit = () => {
    socket.emit('register', userId);
    setStatus(`Registered as ${userId}`);
  };

  const handleTargetIdSubmit = () => {
    socket.emit('connect_request', targetId);
    setStatus(`Trying to connect to ${targetId}...`);
  };

  return (
    <div style={{ display: 'block' }}>
      <div>
        <label htmlFor="">UserID</label>
        <input type="text" onChange={(e) => setUserId(e.target.value)} />
        <button onClick={handleUserIdSubmit} value={userId}>
          Submit User ID
        </button>
      </div>
      <div>
        <label htmlFor="">Target ID</label>
        <input type="text" onChange={(e) => setTargetId(e.target.value)} />
        <button onClick={handleTargetIdSubmit} value={targetId}>
          Submit Target ID
        </button>
      </div>
      <p>Status: {status}</p>
      {connected && <p>✅ Connected! You can now open Chat Page.</p>}
    </div>
  );
}
