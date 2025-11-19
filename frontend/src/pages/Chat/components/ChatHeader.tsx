import { Button, Typography } from 'antd';

const { Title } = Typography;

interface ChatHeaderProps {
  targetId: string | undefined;
  onHome: () => void;
}

function ChatHeader({ targetId, onHome }: ChatHeaderProps) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 12
      }}
    >
      <Title level={4} style={{ margin: 0 }}>
        Chat with {targetId}
      </Title>

      <Button size="small" onClick={onHome}>
        Home
      </Button>
    </div>
  );
}

export default ChatHeader;
