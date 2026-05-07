import { Row, Col, Card, Statistic, Spin, Typography, Divider } from 'antd';
import {
  UserOutlined,
  ShoppingOutlined,
  DollarOutlined,
  FileTextOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '../services/adminService';

const { Title } = Typography;

function fmt(n: number) {
  return n.toLocaleString('vi-VN');
}

export default function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: adminService.getStats,
    staleTime: 60_000,
  });

  if (isLoading) return <Spin size="large" style={{ display: 'block', marginTop: 80 }} />;
  if (!data) return null;

  return (
    <div style={{ padding: 8 }}>
      <Title level={4} style={{ marginBottom: 16 }}>Tổng quan hệ thống</Title>

      <Divider orientation="left">Người dùng</Divider>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Tổng Users" value={data.totalUsers} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Sellers" value={data.totalSellers} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Mới hôm nay" value={data.newUsersToday} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Đơn duyệt Seller"
              value={data.pendingApplications}
              prefix={<FileTextOutlined />}
              valueStyle={data.pendingApplications > 0 ? { color: '#faad14' } : undefined}
            />
          </Card>
        </Col>
      </Row>

      <Divider orientation="left" style={{ marginTop: 24 }}>Doanh thu</Divider>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tổng doanh thu"
              value={fmt(data.totalRevenue)}
              suffix="₫"
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Hôm nay" value={fmt(data.revenueToday)} suffix="₫" prefix={<DollarOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Tháng này" value={fmt(data.revenueMonth)} suffix="₫" prefix={<DollarOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Đơn chờ xử lý" value={data.pendingOrders} prefix={<ShoppingCartOutlined />} valueStyle={data.pendingOrders > 0 ? { color: '#faad14' } : undefined} />
          </Card>
        </Col>
      </Row>

      <Divider orientation="left" style={{ marginTop: 24 }}>Sản phẩm & Đơn hàng</Divider>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Tổng sản phẩm" value={data.totalProducts} prefix={<ShoppingOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Đang bán" value={data.activeProducts} prefix={<ShoppingOutlined />} valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Tổng đơn hàng" value={data.totalOrders} prefix={<ShoppingCartOutlined />} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
