import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser, logout as logoutAction } from '../store/authSlice';
import { 
  useGetProductsQuery,
  useDeleteProductMutation
} from '../store/productsApi';
import { useGetCategoriesQuery } from '../store/categoriesApi';
import { 
  Layout, 
  Card, 
  Typography, 
  Button, 
  Table,
  Space,
  Menu,
  Input,
  Select,
  Tag,
  Avatar,
  Popconfirm,
  message,
  Image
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
  SearchOutlined,
  EyeOutlined
} from '@ant-design/icons';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

const Products = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [filters, setFilters] = useState({
    search: '',
    category: ''
  });

  // RTK Query hooks
  const { 
    data: productsData, 
    isLoading: productsLoading,
    error: productsError
  } = useGetProductsQuery({
    page: pagination.current,
    limit: pagination.pageSize,
    ...filters
  });

  const { data: categoriesData } = useGetCategoriesQuery();
  const [deleteProduct] = useDeleteProductMutation();

  const products = productsData?.data || [];
  const categories = categoriesData?.data || [];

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

  // Məhsulu sil
  const handleDelete = async (id) => {
    try {
      await deleteProduct(id).unwrap();
      message.success('Məhsul uğurla silindi');
    } catch (error) {
      message.error('Məhsul silinə bilmədi');
      console.error('Delete error:', error);
    }
  };

  // Axtarış
  const handleSearch = (value) => {
    setFilters(prev => ({ ...prev, search: value }));
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  // Kateqoriya filteri
  const handleCategoryFilter = (value) => {
    setFilters(prev => ({ ...prev, category: value }));
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  // Cədvəl dəyişiklikləri
  const handleTableChange = (paginationData) => {
    setPagination(prev => ({
      ...prev,
      current: paginationData.current,
      pageSize: paginationData.pageSize
    }));
  };

  // Error handling
  if (productsError) {
    message.error('Məhsullar yüklənə bilmədi');
  }

  // Cədvəl sütunları
  const columns = [
    {
      title: 'Şəkil',
      dataIndex: 'images',
      key: 'images',
      width: 80,
      render: (images) => (
        <Image
          width={50}
          height={50}
          src={images?.[0] || '/placeholder-image.jpg'}
          fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnH8W+ICzABBgaWbwAOLuMEkiOdQJxAOIE4gdgJJCeQnEBwAnECcQOBE0iOBgYzMLABgzTvxWrNk78z3dNNzUOb7j5TdX8/Vd3nXXoZFHgRgHELWBb4DcB4EB12/fYVsNXCwMBgZcABE4Cl8BwCAg4MABwkYoHBgOAhMQkMDgIPiVlgsDE4QEzGAoPCz6CgoPBTWOBHw8PAYGPgoDEJDA4EAxIRgbX8HAQuAhOBgcBBYhIYHAgGJCIDfzF3I9A2NjANjAGZWmAMCAyJCUBgYEhMAsYGJoCwhgbGgMBAklvgH6hlCAyJCUBgYEhMAOGdv5q7EWgbGxgGRoFhYAxIDIlZYANjQGZWmAMABgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLQAGBgYGktwCYGBgYCDJLfAvHpNzKf7iJI0AAAAASUVORK5CYII="
          style={{ objectFit: 'cover', borderRadius: 4 }}
        />
      ),
    },
    {
      title: 'Ad',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.brand}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Kateqoriya',
      dataIndex: ['category', 'name'],
      key: 'category',
      render: (text) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: 'Qiymət',
      dataIndex: 'price',
      key: 'price',
      render: (price, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{price.toFixed(2)} AZN</Text>
          {record.originalPrice && record.originalPrice > price && (
            <Text delete type="secondary" style={{ fontSize: 12 }}>
              {record.originalPrice.toFixed(2)} AZN
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: 'Stok',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock) => (
        <Tag color={stock > 10 ? 'green' : stock > 0 ? 'orange' : 'red'}>
          {stock}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive) => (
        <Tag color={isActive ? 'success' : 'default'}>
          {isActive ? 'Aktiv' : 'Deaktiv'}
        </Tag>
      ),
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
            onClick={() => navigate(`/products/edit/${record._id}`)}
          >
            Redaktə
          </Button>
          <Popconfirm
            title="Bu məhsulu silmək istədiyinizə əminsiniz?"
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
          selectedKeys={['products']}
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
              Məhsullar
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
              <Space>
                <Search
                  placeholder="Məhsul axtar..."
                  allowClear
                  onSearch={handleSearch}
                  style={{ width: 300 }}
                />
                <Select
                  placeholder="Kateqoriya seçin"
                  allowClear
                  style={{ width: 200 }}
                  onChange={handleCategoryFilter}
                >
                  {categories.map(category => (
                    <Option key={category._id} value={category._id}>
                      {category.name}
                    </Option>
                  ))}
                </Select>
              </Space>
              
              <Link to="/products/new">
                <Button type="primary" icon={<PlusOutlined />}>
                  Yeni Məhsul
                </Button>
              </Link>
            </Space>
          </Card>

          {/* Products Table */}
          <Card>
            <Table
              columns={columns}
              dataSource={products}
              rowKey="_id"
              loading={productsLoading}
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: productsData?.pagination?.total || 0,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} / ${total} məhsul`,
              }}
              onChange={handleTableChange}
              scroll={{ x: 800 }}
            />
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
};

export default Products;