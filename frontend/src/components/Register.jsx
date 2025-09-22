import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, Space, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { useRegisterMutation } from '../store/authApi';
import { setCredentials } from '../store/authSlice';

const { Title, Text } = Typography;

const Register = () => {
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    
    try {
      const result = await registerUser(values);
      
      if (result.success) {
        navigate('/dashboard');
      }
    } catch (error) {
      message.error('Qeydiyyat xətası baş verdi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center',
      background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
    }}>
      <Card style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={2} style={{ marginBottom: 8 }}>Qeydiyyat</Title>
            <Text type="secondary">Yeni hesab yaradın</Text>
          </div>

          <Form
            name="register"
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            size="large"
          >
            <Form.Item
              label="Ad və Soyad"
              name="name"
              rules={[
                { required: true, message: 'Ad və soyad daxil edilməlidir!' },
                { min: 2, message: 'Ad ən azı 2 simvol olmalıdır!' },
                { max: 50, message: 'Ad ən çox 50 simvol ola bilər!' }
              ]}
            >
              <Input 
                prefix={<UserOutlined />} 
                placeholder="Ad və soyadınızı daxil edin" 
              />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Email daxil edilməlidir!' },
                { type: 'email', message: 'Email formatı düzgün deyil!' }
              ]}
            >
              <Input 
                prefix={<MailOutlined />} 
                placeholder="Email ünvanınızı daxil edin" 
              />
            </Form.Item>

            <Form.Item
              label="Parol"
              name="password"
              rules={[
                { required: true, message: 'Parol daxil edilməlidir!' },
                { min: 6, message: 'Parol ən azı 6 simvol olmalıdır!' }
              ]}
            >
              <Input.Password 
                prefix={<LockOutlined />} 
                placeholder="Parolunuzu daxil edin" 
              />
            </Form.Item>

            <Form.Item
              label="Parol Təsdiqi"
              name="confirmPassword"
              dependencies={['password']}
              rules={[
                { required: true, message: 'Parol təsdiqi daxil edilməlidir!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Parollar uyğun gəlmir!'));
                  },
                }),
              ]}
            >
              <Input.Password 
                prefix={<LockOutlined />} 
                placeholder="Parolunuzu təsdiqləyin" 
              />
            </Form.Item>

            <Form.Item>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                block
                style={{ height: 45, backgroundColor: '#52c41a', borderColor: '#52c41a' }}
              >
                Qeydiyyat ol
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center' }}>
            <Text type="secondary">
              Artıq hesabınız var?{' '}
              <Link to="/login" style={{ fontWeight: 'bold' }}>
                Giriş edin
              </Link>
            </Text>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default Register;