import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser, logout as logoutAction } from '../store/authSlice';
import { 
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation
} from '../store/productsApi';
import { useGetCategoriesQuery } from '../store/categoriesApi';
import { 
  Layout, 
  Card, 
  Typography, 
  Button, 
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Space,
  Menu,
  Avatar,
  message,
  Spin,
  Row,
  Col,
  Divider,
  Tag
} from 'antd';
import { 
  UserOutlined, 
  LogoutOutlined, 
  ShoppingOutlined,
  AppstoreOutlined,
  DashboardOutlined,
  SaveOutlined,
  ArrowLeftOutlined,
  PlusOutlined,
  DeleteOutlined
} from '@ant-design/icons';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const ProductForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const [form] = Form.useForm();
  const user = useSelector(selectCurrentUser);

  const isEditMode = !!id;

  // RTK Query hooks
  const { data: categoriesData } = useGetCategoriesQuery();
  
  const { 
    data: productData,
    isLoading: productLoading 
  } = useGetProductQuery(id, { skip: !isEditMode });

  const [createProduct, { isLoading: createLoading }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updateLoading }] = useUpdateProductMutation();

  const categories = categoriesData?.data || [];
  const loading = createLoading || updateLoading;
  const initialLoading = isEditMode && productLoading;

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
    if (isEditMode && productData?.data) {
      const product = productData.data;
      
      form.setFieldsValue({
        name: product.name,
        description: product.description,
        price: product.price,
        originalPrice: product.originalPrice,
        category: product.category._id,
        brand: product.brand || '',
        stock: product.stock,
        images: product.images || [],
        colors: product.colors || [],
        sizes: product.sizes || [],
        tags: product.tags || [],
        isActive: product.isActive,
        isFeatured: product.isFeatured || false,
        seoTitle: product.seoTitle || '',
        seoDescription: product.seoDescription || ''
      });
    }
  }, [productData, isEditMode, form]);

  // Form submit
  const handleSubmit = async (values) => {
    try {
      // Boş massivləri təmizlə
      const cleanedValues = {
        ...values,
        images: values.images?.filter(img => img && img.trim()) || [],
        colors: values.colors?.filter(color => color && color.trim()) || [],
        sizes: values.sizes?.filter(size => size && size.trim()) || [],
        tags: values.tags?.filter(tag => tag && tag.trim()) || []
      };

      if (isEditMode) {
        await updateProduct({ id, ...cleanedValues }).unwrap();
        message.success('Məhsul uğurla yeniləndi');
      } else {
        await createProduct(cleanedValues).unwrap();
        message.success('Məhsul uğurla yaradıldı');
      }
      navigate('/products');
    } catch (error) {
      console.error('Product save error:', error);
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
              {isEditMode ? 'Məhsul Redaktəsi' : 'Yeni Məhsul'}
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
                onClick={() => navigate('/products')}
              >
                Məhsullara qayıt
              </Button>
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                isActive: true,
                isFeatured: false,
                stock: 0,
                images: [''],
                colors: [''],
                sizes: [''],
                tags: ['']
              }}
            >
              <Row gutter={24}>
                {/* Sol sütun - Əsas məlumatlar */}
                <Col xs={24} lg={12}>
                  <Card title="Əsas Məlumatlar" size="small">
                    <Form.Item
                      label="Məhsul Adı"
                      name="name"
                      rules={[
                        { required: true, message: 'Məhsul adı daxil edilməlidir' },
                        { max: 100, message: 'Məhsul adı ən çox 100 simvol ola bilər' }
                      ]}
                    >
                      <Input placeholder="Məhsul adını daxil edin" />
                    </Form.Item>

                    <Form.Item
                      label="Təsvir"
                      name="description"
                      rules={[
                        { required: true, message: 'Təsvir daxil edilməlidir' },
                        { max: 2000, message: 'Təsvir ən çox 2000 simvol ola bilər' }
                      ]}
                    >
                      <TextArea 
                        rows={6} 
                        placeholder="Məhsul təsvirini daxil edin"
                        showCount
                        maxLength={2000}
                      />
                    </Form.Item>

                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item
                          label="Qiymət"
                          name="price"
                          rules={[
                            { required: true, message: 'Qiymət daxil edilməlidir' }
                          ]}
                        >
                          <InputNumber
                            style={{ width: '100%' }}
                            placeholder="0.00"
                            min={0}
                            precision={2}
                            addonAfter="AZN"
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          label="Orijinal Qiymət"
                          name="originalPrice"
                        >
                          <InputNumber
                            style={{ width: '100%' }}
                            placeholder="0.00"
                            min={0}
                            precision={2}
                            addonAfter="AZN"
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item
                          label="Kateqoriya"
                          name="category"
                          rules={[
                            { required: true, message: 'Kateqoriya seçilməlidir' }
                          ]}
                        >
                          <Select placeholder="Kateqoriya seçin">
                            {categories.map(category => (
                              <Option key={category._id} value={category._id}>
                                {category.name}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          label="Brend"
                          name="brand"
                        >
                          <Input placeholder="Brend adını daxil edin" />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Form.Item
                      label="Stok Miqdarı"
                      name="stock"
                      rules={[
                        { required: true, message: 'Stok miqdarı daxil edilməlidir' }
                      ]}
                    >
                      <InputNumber
                        style={{ width: '100%' }}
                        placeholder="0"
                        min={0}
                      />
                    </Form.Item>
                  </Card>

                  {/* Şəkillər */}
                  <Card title="Şəkillər" size="small" style={{ marginTop: 16 }}>
                    <Form.List name="images">
                      {(fields, { add, remove }) => (
                        <>
                          {fields.map(({ key, name, ...restField }) => (
                            <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                              <Form.Item
                                {...restField}
                                name={name}
                                style={{ flex: 1 }}
                                rules={[{ required: true, message: 'Şəkil URL daxil edin' }]}
                              >
                                <Input placeholder="Şəkil URL" />
                              </Form.Item>
                              <Button
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => remove(name)}
                              />
                            </Space>
                          ))}
                          <Form.Item>
                            <Button
                              type="dashed"
                              onClick={() => add()}
                              block
                              icon={<PlusOutlined />}
                            >
                              Şəkil əlavə et
                            </Button>
                          </Form.Item>
                        </>
                      )}
                    </Form.List>
                  </Card>
                </Col>

                {/* Sağ sütun - Əlavə məlumatlar */}
                <Col xs={24} lg={12}>
                  {/* Rənglər və Ölçülər */}
                  <Card title="Variantlar" size="small">
                    <Form.List name="colors">
                      {(fields, { add, remove }) => (
                        <>
                          <Text strong>Rənglər</Text>
                          {fields.map(({ key, name, ...restField }) => (
                            <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                              <Form.Item
                                {...restField}
                                name={name}
                                style={{ flex: 1 }}
                              >
                                <Input placeholder="Rəng" />
                              </Form.Item>
                              <Button
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => remove(name)}
                              />
                            </Space>
                          ))}
                          <Form.Item>
                            <Button
                              type="dashed"
                              onClick={() => add()}
                              block
                              icon={<PlusOutlined />}
                              style={{ marginBottom: 16 }}
                            >
                              Rəng əlavə et
                            </Button>
                          </Form.Item>
                        </>
                      )}
                    </Form.List>

                    <Form.List name="sizes">
                      {(fields, { add, remove }) => (
                        <>
                          <Text strong>Ölçülər</Text>
                          {fields.map(({ key, name, ...restField }) => (
                            <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                              <Form.Item
                                {...restField}
                                name={name}
                                style={{ flex: 1 }}
                              >
                                <Input placeholder="Ölçü" />
                              </Form.Item>
                              <Button
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => remove(name)}
                              />
                            </Space>
                          ))}
                          <Form.Item>
                            <Button
                              type="dashed"
                              onClick={() => add()}
                              block
                              icon={<PlusOutlined />}
                            >
                              Ölçü əlavə et
                            </Button>
                          </Form.Item>
                        </>
                      )}
                    </Form.List>
                  </Card>

                  {/* Etiketlər */}
                  <Card title="Etiketlər" size="small" style={{ marginTop: 16 }}>
                    <Form.List name="tags">
                      {(fields, { add, remove }) => (
                        <>
                          {fields.map(({ key, name, ...restField }) => (
                            <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                              <Form.Item
                                {...restField}
                                name={name}
                                style={{ flex: 1 }}
                              >
                                <Input placeholder="Etiket" />
                              </Form.Item>
                              <Button
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => remove(name)}
                              />
                            </Space>
                          ))}
                          <Form.Item>
                            <Button
                              type="dashed"
                              onClick={() => add()}
                              block
                              icon={<PlusOutlined />}
                            >
                              Etiket əlavə et
                            </Button>
                          </Form.Item>
                        </>
                      )}
                    </Form.List>
                  </Card>

                  {/* SEO */}
                  <Card title="SEO Tənzimləmələri" size="small" style={{ marginTop: 16 }}>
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
                        rows={3} 
                        placeholder="SEO təsvirini daxil edin"
                        maxLength={160}
                        showCount
                      />
                    </Form.Item>
                  </Card>

                  {/* Status */}
                  <Card title="Status" size="small" style={{ marginTop: 16 }}>
                    <Form.Item
                      label="Aktiv"
                      name="isActive"
                      valuePropName="checked"
                    >
                      <Switch 
                        checkedChildren="Aktiv" 
                        unCheckedChildren="Deaktiv"
                      />
                    </Form.Item>

                    <Form.Item
                      label="Seçilmiş məhsul"
                      name="isFeatured"
                      valuePropName="checked"
                    >
                      <Switch 
                        checkedChildren="Bəli" 
                        unCheckedChildren="Xeyr"
                      />
                    </Form.Item>
                  </Card>
                </Col>
              </Row>

              <Divider />

              <div style={{ textAlign: 'right' }}>
                <Space>
                  <Button onClick={() => navigate('/products')}>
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

export default ProductForm;