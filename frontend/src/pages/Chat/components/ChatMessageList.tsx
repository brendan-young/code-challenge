import { RefObject } from 'react';
import { Typography } from 'antd';

const { Text } = Typography;

interface Message {
  sender: string;
  text: string;
}

interface ChatMessageListProps {
  messages: Message[];
  messagesEndRef: RefObject<HTMLDivElement | null>;
}

function ChatMessageList({ messages, messagesEndRef }: ChatMessageListProps) {
  return (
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
              <div
                style={{
                  textAlign: 'center',
                  color: '#888',
                  margin: '8px 0'
                }}
              >
                {msg.text}
              </div>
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

      {/* Auto-scroll ref */}
      <div ref={messagesEndRef} />
    </div>
  );
}

export default ChatMessageList;
