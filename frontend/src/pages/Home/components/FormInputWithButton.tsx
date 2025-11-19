import { Input, Button, Typography, ButtonProps } from 'antd';

const { Text } = Typography;

type ButtonType = ButtonProps['type'];

interface FormInputWithButtonProps {
  label: string;
  placeholder: string;
  prefix?: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  buttonText: string;
  onButtonClick: () => void;
  type?: ButtonType;
}

const FormInputWithButton = ({
  label,
  placeholder,
  prefix,
  value,
  onChange,
  buttonText,
  onButtonClick,
  type = 'primary'
}: FormInputWithButtonProps) => {
  return (
    <div>
      <Text strong>{label}</Text>
      <Input
        placeholder={placeholder}
        prefix={prefix}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ marginTop: 6 }}
      />
      <Button type={type} block onClick={onButtonClick} style={{ marginTop: 8 }}>
        {buttonText}
      </Button>
    </div>
  );
};

export default FormInputWithButton;
