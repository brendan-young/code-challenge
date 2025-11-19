import { Input, Button } from 'antd';

interface ChatInputBarProps {
  message: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

function ChatInputBar({ message, onChange, onSubmit }: ChatInputBarProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '0.5rem',
        justifyContent: 'flex-end',
        marginTop: 'auto'
      }}
    >
      <Input
        placeholder="Type a message..."
        value={message}
        onChange={(e) => onChange(e.target.value)}
        onPressEnter={onSubmit}
      />
      <Button type="primary" onClick={onSubmit}>
        Send
      </Button>
    </div>
  );
}

export default ChatInputBar;
