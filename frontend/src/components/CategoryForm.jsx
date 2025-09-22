import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser, logout as logoutAction } from '../store/authSlice';
import { 
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation
} from '../store/categoriesApi';
import { 
  Layout, 
  Card, 
  Typography, 
  Button, 
  Form,
  Input,
  Select,
  Switch,
  Space,
  Menu,
  Avatar,
  message,
  Spin
} from 'antd';
import { 
  UserOutlined, 
  LogoutOutlined, 
  ShoppingOutlined,
  AppstoreOutlined,
  DashboardOutlined,
  SaveOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const CategoryForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const [form] = Form.useForm();
  const user = useSelector(selectCurrentUser);

  const isEditMode = !!id;

  // RTK Query hooks
  const { 
    data: categoriesData,
    isLoading: categoriesLoading 
  } = useGetCategoriesQuery({ rootOnly: 'true' });

  const { 
    data: categoryData,
    isLoading: categoryLoading 
  } = useGetCategoryQuery(id, { skip: !isEditMode });

  const [createCategory, { isLoading: createLoading }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: updateLoading }] = useUpdateCategoryMutation();

  const loading = createLoading || updateLoading;
  const initialLoading = isEditMode && categoryLoading;

  // Parent kateqoriyalar
  let parentCategories = categoriesData?.data || [];
  if (isEditMode && id) {
    parentCategories = parentCategories.filter(cat => cat._id !== id);
  }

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

  // Form ilə məlumatları doldur
  useEffect(() => {
    if (isEditMode && categoryData?.data) {
      const category = categoryData.data;
      form.setFieldsValue({
        name: category.name,
        description: category.description || '',
        parentCategory: category.parentCategory?._id || undefined,
        isActive: category.isActive,
        sortOrder: category.sortOrder || 0,
        seoTitle: category.seoTitle || '',
        seoDescription: category.seoDescription || ''
      });
    }
  }, [categoryData, isEditMode, form]);

  // Form submit
  const handleSubmit = async (values) => {
    try {
      if (isEditMode) {
        await updateCategory({ id, ...values }).unwrap();
        message.success('Kateqoriya uğurla yeniləndi');
      } else {
        await createCategory(values).unwrap();
        message.success('Kateqoriya uğurla yaradıldı');
      }
      navigate('/categories');
    } catch (error) {
      console.error('Category save error:', error);
      message.error(error.message || 'Xəta baş verdi');
    }
  };

  if (initialLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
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
              {isEditMode ? 'Kateqoriya Redaktəsi' : 'Yeni Kateqoriya'}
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
          <Card>
            <div style={{ marginBottom: 24 }}>
              <Button
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/categories')}
              >
                Kateqoriyalara qayıt
              </Button>
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                isActive: true,
                sortOrder: 0
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                {/* Sol sütun */}
                <div>
                  <Form.Item
                    label="Kateqoriya Adı"
                    name="name"
                    rules={[
                      { required: true, message: 'Kateqoriya adı daxil edilməlidir' },
                      { max: 50, message: 'Kateqoriya adı ən çox 50 simvol ola bilər' }
                    ]}
                  >
                    <Input placeholder="Kateqoriya adını daxil edin" />
                  </Form.Item>

                  <Form.Item
                    label="Təsvir"
                    name="description"
                  >
                    <TextArea 
                      rows={4} 
                      placeholder="Kateqoriya təsvirini daxil edin"
                      maxLength={500}
                      showCount
                    />
                  </Form.Item>

                  <Form.Item
                    label="Ana Kateqoriya"
                    name="parentCategory"
                  >
                    <Select
                      placeholder="Ana kateqoriya seçin (opsional)"
                      allowClear
                    >
                      {parentCategories.map(category => (
                        <Option key={category._id} value={category._id}>
                          {category.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item
                    label="Sıralama"
                    name="sortOrder"
                  >
                    <Input 
                      type="number" 
                      placeholder="0"
                      min={0}
                    />
                  </Form.Item>
                </div>

                {/* Sağ sütun */}
                <div>
                  <Form.Item
                    label="SEO Başlığı"
                    name="seoTitle"
                  >
                    <Input 
                      placeholder="SEO başlığını daxil edin"
                      maxLength={70}
                      showCount
                    />
                  </Form.Item>

                  <Form.Item
                    label="SEO Təsviri"
                    name="seoDescription"
                  >
                    <TextArea 
                      rows={4} 
                      placeholder="SEO təsvirini daxil edin"
                      maxLength={160}
                      showCount
                    />
                  </Form.Item>

                  <Form.Item
                    label="Status"
                    name="isActive"
                    valuePropName="checked"
                  >
                    <Switch 
                      checkedChildren="Aktiv" 
                      unCheckedChildren="Deaktiv"
                    />
                  </Form.Item>
                </div>
              </div>

              <div style={{ marginTop: 32, textAlign: 'right' }}>
                <Space>
                  <Button onClick={() => navigate('/categories')}>
                    Ləğv et
                  </Button>
                  <Button 
                    type="primary" 
                    htmlType="submit"
                    loading={loading}
                    icon={<SaveOutlined />}
                  >
                    {isEditMode ? 'Yenilə' : 'Yadda saxla'}
                  </Button>
                </Space>
              </div>
            </Form>
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
};

export default CategoryForm;