import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser, logout as logoutAction } from '../store/authSlice';
import { useGetProductsQuery } from '../store/productsApi';
import { useGetCategoriesQuery } from '../store/categoriesApi';
import { 
  Layout, 
  Card, 
  Typography, 
  Button, 
  Row, 
  Col, 
  Statistic, 
  Menu,
  Space,
  Avatar,
  message
} from 'antd';
import { 
  UserOutlined, 
  LogoutOutlined, 
  ShoppingOutlined,
  AppstoreOutlined,
  DashboardOutlined,
  PlusOutlined,
  ShoppingCartOutlined,
  TagsOutlined
} from '@ant-design/icons';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  // RTK Query hooks
  const { 
    data: productsData, 
    isLoading: productsLoading,
    error: productsError
  } = useGetProductsQuery({ limit: 1000 });

  const { 
    data: categoriesData, 
    isLoading: categoriesLoading,
    error: categoriesError 
  } = useGetCategoriesQuery();

  // Statistics hesabla
  const stats = {
    products: productsData?.data?.length || 0,
    categories: categoriesData?.data?.length || 0,
    totalValue: productsData?.data?.reduce((sum, product) => sum + (product.price * product.stock), 0) || 0
  };

  const isLoading = productsLoading || categoriesLoading;

  // Logout handler
  const handleLogout = () => {
    dispatch(logoutAction());
    navigate('/login');
  };

  // Menu items
  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
      onClick: () => navigate('/dashboard')
    },
    {
      key: 'products',
      icon: <ShoppingOutlined />,
      label: 'Məhsullar',
      onClick: () => navigate('/products')
    },
    {
      key: 'categories',
      icon: <AppstoreOutlined />,
      label: 'Kateqoriyalar',
      onClick: () => navigate('/categories')
    }
  ];

  // Errors handling
  if (productsError || categoriesError) {
    message.error('Məlumatlar yüklənə bilmədi');
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sider width={250} style={{ background: '#fff' }}>
        <div style={{ 
          padding: '16px', 
          textAlign: 'center', 
          borderBottom: '1px solid #f0f0f0' 
        }}>
          <Title level={4} style={{ margin: 0, color: '#1890ff' }}>
            E-Commerce
          </Title>
          <Text type="secondary">Admin Panel</Text>
        </div>
        
        <Menu
          mode="inline"
          defaultSelectedKeys={['dashboard']}
          style={{ border: 0, marginTop: 16 }}
          items={menuItems}
        />
      </Sider>

      <Layout>
        {/* Header */}
        <Header style={{ 
          background: '#fff', 
          padding: '0 24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>
              Dashboard
            </Title>
            <Text type="secondary">Xoş gəldiniz, {user?.name}!</Text>
          </div>
          
          <Space>
            <Avatar icon={<UserOutlined />} />
            <Button 
              type="primary" 
              danger 
              icon={<LogoutOutlined />}
              onClick={handleLogout}
            >
              Çıxış
            </Button>
          </Space>
        </Header>

        <Content style={{ margin: '24px' }}>
          {/* Stats Cards */}
          <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={12} lg={8}>
              <Card>
                <Statistic
                  title="Ümumi Məhsullar"
                  value={stats.products}
                  prefix={<ShoppingOutlined style={{ color: '#1890ff' }} />}
                  loading={isLoading}
                />
              </Card>
            </Col>
            
            <Col xs={24} sm={12} lg={8}>
              <Card>
                <Statistic
                  title="Kateqoriyalar"
                  value={stats.categories}
                  prefix={<AppstoreOutlined style={{ color: '#52c41a' }} />}
                  loading={isLoading}
                />
              </Card>
            </Col>
            
            <Col xs={24} sm={12} lg={8}>
              <Card>
                <Statistic
                  title="Ümumi Dəyər"
                  value={stats.totalValue}
                  precision={2}
                  suffix="AZN"
                  prefix={<TagsOutlined style={{ color: '#fa8c16' }} />}
                  loading={isLoading}
                />
              </Card>
            </Col>
          </Row>

          {/* Quick Actions */}
          <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
            <Col span={24}>
              <Card title="Sürətli Əməliyyatlar" 
                    extra={<ShoppingCartOutlined style={{ fontSize: 20, color: '#1890ff' }} />}>
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12} lg={6}>
                    <Link to="/products/new">
                      <Card 
                        hoverable
                        style={{ textAlign: 'center', height: 120 }}
                        bodyStyle={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '100%'
                        }}
                      >
                        <PlusOutlined style={{ fontSize: 24, color: '#1890ff', marginBottom: 8 }} />
                        <Text strong>Yeni Məhsul</Text>
                      </Card>
                    </Link>
                  </Col>
                  
                  <Col xs={24} sm={12} lg={6}>
                    <Link to="/products">
                      <Card 
                        hoverable
                        style={{ textAlign: 'center', height: 120 }}
                        bodyStyle={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '100%'
                        }}
                      >
                        <ShoppingOutlined style={{ fontSize: 24, color: '#52c41a', marginBottom: 8 }} />
                        <Text strong>Məhsulları İdarə Et</Text>
                      </Card>
                    </Link>
                  </Col>
                  
                  <Col xs={24} sm={12} lg={6}>
                    <Link to="/categories/new">
                      <Card 
                        hoverable
                        style={{ textAlign: 'center', height: 120 }}
                        bodyStyle={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '100%'
                        }}
                      >
                        <PlusOutlined style={{ fontSize: 24, color: '#fa8c16', marginBottom: 8 }} />
                        <Text strong>Yeni Kateqoriya</Text>
                      </Card>
                    </Link>
                  </Col>
                  
                  <Col xs={24} sm={12} lg={6}>
                    <Link to="/categories">
                      <Card 
                        hoverable
                        style={{ textAlign: 'center', height: 120 }}
                        bodyStyle={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '100%'
                        }}
                      >
                        <AppstoreOutlined style={{ fontSize: 24, color: '#722ed1', marginBottom: 8 }} />
                        <Text strong>Kateqoriyaları İdarə Et</Text>
                      </Card>
                    </Link>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>

          {/* User Info */}
          <Card title="Hesab Məlumatları">
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={12}>
                <Space direction="vertical" size="middle">
                  <div>
                    <Text type="secondary">Ad və Soyad:</Text>
                    <br />
                    <Text strong style={{ fontSize: 16 }}>{user?.name}</Text>
                  </div>
                  <div>
                    <Text type="secondary">Email:</Text>
                    <br />
                    <Text strong style={{ fontSize: 16 }}>{user?.email}</Text>
                  </div>
                </Space>
              </Col>
              <Col xs={24} lg={12}>
                <Space direction="vertical" size="middle">
                  <div>
                    <Text type="secondary">Rol:</Text>
                    <br />
                    <Text strong style={{ fontSize: 16, textTransform: 'capitalize' }}>{user?.role}</Text>
                  </div>
                  <div>
                    <Text type="secondary">Qeydiyyat tarixi:</Text>
                    <br />
                    <Text strong style={{ fontSize: 16 }}>
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('az-AZ') : 'Bilinmir'}
                    </Text>
                  </div>
                </Space>
              </Col>
            </Row>
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
};

export default Dashboard;