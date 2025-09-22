
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser, logout as logoutAction } from '../store/authSlice';
import { 
  useGetCategoriesQuery,
  useDeleteCategoryMutation
} from '../store/categoriesApi';
import { 
  Layout, 
  Card, 
  Typography, 
  Button, 
  Table,
  Space,
  Menu,
  Input,
  Tag,
  Avatar,
  Popconfirm,
  message
} from 'antd';
import { 
  UserOutlined, 
  LogoutOutlined, 
  ShoppingOutlined,
  AppstoreOutlined,
  DashboardOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined
} from '@ant-design/icons';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { Search } = Input;

const Categories = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const [searchText, setSearchText] = useState('');

  // RTK Query hooks
  const { 
    data: categoriesData, 
    isLoading,
    error 
  } = useGetCategoriesQuery({ includeInactive: 'true' });

  const [deleteCategory] = useDeleteCategoryMutation();

  const categories = categoriesData?.data || [];

  // Logout handler
  const handleLogout = () => {
    dispatch(logoutAction());
    navigate('/login');
  };

  // Kateqoriyanı sil
  const handleDelete = async (id) => {
    try {
      await deleteCategory(id).unwrap();
      message.success('Kateqoriya uğurla silindi');
    } catch (error) {
      message.error(error.message || 'Kateqoriya silinə bilmədi');
      console.error('Delete error:', error);
    }
  };

  // Error handling
  if (error) {
    message.error('Kateqoriyalar yüklənə bilmədi');
  }

  // Axtarış funksiyası
  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchText.toLowerCase()) ||
    (category.description && category.description.toLowerCase().includes(searchText.toLowerCase()))
  );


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
    
  // Cədvəl sütunları
  const columns = [
    {
      title: 'Ad',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          {record.slug && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              /{record.slug}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: 'Təsvir',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text) => text || '-',
    },
    {
      title: 'Ana Kateqoriya',
      dataIndex: ['parentCategory', 'name'],
      key: 'parentCategory',
      render: (text) => text ? <Tag color="blue">{text}</Tag> : <Tag>Əsas kateqoriya</Tag>,
    },
    {
      title: 'Sıralama',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      width: 100,
      render: (sortOrder) => sortOrder || 0,
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive) => (
        <Tag color={isActive ? 'success' : 'default'}>
          {isActive ? 'Aktiv' : 'Deaktiv'}
        </Tag>
      ),
    },
    {
      title: 'Yaradılma tarixi',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString('az-AZ'),
    },
    {
      title: 'Əməliyyatlar',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => navigate(`/categories/edit/${record._id}`)}
          >
            Redaktə
          </Button>
          <Popconfirm
            title="Bu kateqoriyanı silmək istədiyinizə əminsiniz?"
            description="Bu kateqoriyada məhsul varsa, əvvəlcə məhsulları silin."
            onConfirm={() => handleDelete(record._id)}
            okText="Bəli"
            cancelText="Xeyr"
          >
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
            >
              Sil
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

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
          selectedKeys={['categories']}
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
              Kateqoriyalar
            </Title>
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
          {/* Actions Bar */}
          <Card style={{ marginBottom: 24 }}>
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Search
                placeholder="Kateqoriya axtar..."
                allowClear
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 300 }}
              />
              
              <Link to="/categories/new">
                <Button type="primary" icon={<PlusOutlined />}>
                  Yeni Kateqoriya
                </Button>
              </Link>
            </Space>
          </Card>

          {/* Categories Table */}
          <Card>
            <Table
              columns={columns}
              dataSource={filteredCategories}
              rowKey="_id"
              loading={isLoading}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} / ${total} kateqoriya`,
              }}
              scroll={{ x: 800 }}
            />
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
};

export default Categories;