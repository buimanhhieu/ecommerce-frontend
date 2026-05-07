import { useState } from 'react';
import {
  Table,
  Tag,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Avatar,
  Typography,
  message,
} from 'antd';
import { UserOutlined, SearchOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService, type AdminUserResponse } from '../services/adminService';
import { useDebounce } from '@/hooks/useDebounce';

const { Option } = Select;

const ROLE_COLORS: Record<string, string> = { USER: 'blue', SELLER: 'purple', ADMIN: 'red' };
const STATUS_COLORS: Record<string, string> = { ACTIVE: 'green', SUSPENDED: 'orange', BANNED: 'red' };

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const [statusModal, setStatusModal] = useState<AdminUserResponse | null>(null);
  const [roleModal, setRoleModal] = useState<AdminUserResponse | null>(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, debouncedSearch, filterRole, filterStatus],
    queryFn: () =>
      adminService.getUsers({
        page: page - 1,
        size: 20,
        search: debouncedSearch || undefined,
        filterRole: filterRole || undefined,
        filterStatus: filterStatus || undefined,
      }),
  });

  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      adminService.updateUserRole(userId, role),
    onSuccess: () => {
      message.success('Đã cập nhật role');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setRoleModal(null);
    },
    onError: (err: any) => message.error(err?.response?.data?.message || 'Lỗi'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ userId, status, reason }: { userId: string; status: string; reason: string }) =>
      adminService.updateUserStatus(userId, status, reason),
    onSuccess: () => {
      message.success('Đã cập nhật trạng thái');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setStatusModal(null);
    },
    onError: (err: any) => message.error(err?.response?.data?.message || 'Lỗi'),
  });

  const columns = [
    {
      title: 'Người dùng',
      key: 'user',
      render: (_: unknown, r: AdminUserResponse) => (
        <Space>
          <Avatar src={r.avatarUrl} icon={<UserOutlined />} />
          <span>
            <div>{r.name}</div>
            <div style={{ fontSize: 12, color: '#888' }}>{r.email}</div>
          </span>
        </Space>
      ),
    },
    { title: 'SĐT', dataIndex: 'phone', key: 'phone' },
    {
      title: 'Role',
      key: 'role',
      render: (_: unknown, r: AdminUserResponse) => (
        <Tag color={ROLE_COLORS[r.role] ?? 'default'}>{r.role}</Tag>
      ),
    },
    {
      title: 'Trạng thái',
      key: 'status',
      render: (_: unknown, r: AdminUserResponse) => (
        <Tag color={STATUS_COLORS[r.status] ?? 'default'}>{r.status}</Tag>
      ),
    },
    {
      title: 'Hành động',
      key: 'actions',
      render: (_: unknown, r: AdminUserResponse) => (
        <Space>
          <Button size="small" onClick={() => { setRoleModal(r); form.setFieldsValue({ role: r.role }); }}>
            Đổi Role
          </Button>
          <Button size="small" danger onClick={() => { setStatusModal(r); form.resetFields(); }}>
            Trạng thái
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Typography.Title level={4}>Quản lý người dùng</Typography.Title>

      <Space style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <Input
          placeholder="Tìm theo tên, email..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ width: 240 }}
          allowClear
        />
        <Select
          placeholder="Lọc Role"
          allowClear
          style={{ width: 140 }}
          value={filterRole || undefined}
          onChange={(v) => { setFilterRole(v ?? ''); setPage(1); }}
        >
          <Option value="USER">User</Option>
          <Option value="SELLER">Seller</Option>
          <Option value="ADMIN">Admin</Option>
        </Select>
        <Select
          placeholder="Lọc Status"
          allowClear
          style={{ width: 140 }}
          value={filterStatus || undefined}
          onChange={(v) => { setFilterStatus(v ?? ''); setPage(1); }}
        >
          <Option value="ACTIVE">Active</Option>
          <Option value="SUSPENDED">Suspended</Option>
          <Option value="BANNED">Banned</Option>
        </Select>
      </Space>

      <Table
        rowKey="userId"
        dataSource={data?.content}
        columns={columns}
        loading={isLoading}
        pagination={{
          current: page,
          pageSize: 20,
          total: data?.totalElements,
          onChange: setPage,
          showSizeChanger: false,
        }}
        size="small"
      />

      {/* Change Role Modal */}
      <Modal
        open={!!roleModal}
        title={`Đổi role: ${roleModal?.name}`}
        onCancel={() => setRoleModal(null)}
        onOk={() =>
          form.validateFields().then(({ role }) => {
            if (roleModal) roleMutation.mutate({ userId: roleModal.userId, role });
          })
        }
        okButtonProps={{ loading: roleMutation.isPending }}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="role" label="Role mới" rules={[{ required: true }]}>
            <Select>
              <Option value="USER">USER</Option>
              <Option value="SELLER">SELLER</Option>
              <Option value="ADMIN">ADMIN</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Change Status Modal */}
      <Modal
        open={!!statusModal}
        title={`Cập nhật trạng thái: ${statusModal?.name}`}
        onCancel={() => setStatusModal(null)}
        onOk={() =>
          form.validateFields().then(({ status, reason }) => {
            if (statusModal) statusMutation.mutate({ userId: statusModal.userId, status, reason });
          })
        }
        okButtonProps={{ loading: statusMutation.isPending, danger: true }}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
            <Select>
              <Option value="ACTIVE">ACTIVE</Option>
              <Option value="SUSPENDED">SUSPENDED (tạm khóa)</Option>
              <Option value="BANNED">BANNED (cấm vĩnh viễn)</Option>
            </Select>
          </Form.Item>
          <Form.Item name="reason" label="Lý do" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
