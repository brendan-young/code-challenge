import { Typography } from 'antd';

const { Title, Text } = Typography;

interface HomeHeaderProps {
  title: string;
  desc: string;
}

const HomeHeader = ({ title, desc }: HomeHeaderProps) => {
  return (
    <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
      <Title level={3} data-testid="txt__welcome">
        {title}
      </Title>
      <Text type="secondary">{desc}</Text>
    </div>
  );
};

export default HomeHeader;
