import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, Space, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '../store/authApi';
import { setCredentials } from '../store/authSlice';

const { Title, Text } = Typography;

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();

  const onFinish = async (values) => {
    try {
      const result = await login(values).unwrap();
      
      if (result.success) {
        dispatch(setCredentials({
          user: result.user,
          token: result.token
        }));
        
        message.success(result.message || 'Giriş uğurla tamamlandı!');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
      message.error(error.message || 'Giriş xətası baş verdi');
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <Card style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={2} style={{ marginBottom: 8 }}>Giriş</Title>
            <Text type="secondary">Hesabınıza daxil olun</Text>
          </div>

          <Form
            name="login"
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            size="large"
          >
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Email daxil edilməlidir!' },
                { type: 'email', message: 'Email formatı düzgün deyil!' }
              ]}
            >
              <Input 
                prefix={<UserOutlined />} 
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

            <Form.Item>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={isLoading}
                block
                style={{ height: 45 }}
              >
                Giriş et
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center' }}>
            <Text type="secondary">
              Hesabınız yoxdur?{' '}
              <Link to="/register" style={{ fontWeight: 'bold' }}>
                Qeydiyyatdan keçin
              </Link>
            </Text>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default Login;