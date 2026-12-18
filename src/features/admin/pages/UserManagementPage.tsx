import React, { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/adminApi';
import { Avatar } from '../../../components/ui/Avatar';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { DataTable, Column } from '../../../components/ui/DataTable';
import { Modal } from '../../../components/ui/Modal';
import { useToast } from '../../../components/ui/ToastContext';
import { getErrorMessage } from '../../../lib/apiError';
import { readable } from '../../../lib/labels';
import { useDebouncedValue } from '../../../lib/useDebouncedValue';
import { Search, Shield, UserCheck, UserX, Check, Trash2, AlertTriangle } from 'lucide-react';
import { AdminUserItem } from '../types';
import { UserRole } from '../../auth/types';
import { useAuth } from '../../auth/hooks/useAuth';

export const UserManagementPage: React.FC = () => {
  const { addToast } = useToast();
  const { user: currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(searchTerm.trim());
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);
  const [userToDelete, setUserToDelete] = useState<AdminUserItem | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-users', search, page],
    queryFn: () => adminApi.getUsers({ search: search || undefined, page, pageSize: 20 }),
    placeholderData: keepPreviousData,
  });

  const users = data?.data || [];

  const handleToggleStatus = async (user: AdminUserItem) => {
    const nextStatus = !user.isActive;
    try {
      await adminApi.updateUserStatus(user.id, nextStatus);
      addToast(`User ${user.email} is now ${nextStatus ? 'Enabled' : 'Disabled'}`, 'success');
      refetch();
    } catch (err: unknown) {
      addToast(getErrorMessage(err, 'Failed to update user status'), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(userToDelete.id);
      addToast(`User ${userToDelete.email} has been permanently deleted`, 'success');
      setUserToDelete(null);
      refetch();
    } catch (err: unknown) {
      addToast(getErrorMessage(err, 'Failed to delete user'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleOpenRoleModal = (user: AdminUserItem) => {
    setEditingUser(user);
    setSelectedRoles(user.roles || []);
  };

  const handleSaveRoles = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setUpdating(true);
    try {
      await adminApi.updateUserRoles(editingUser.id, selectedRoles);
      addToast(`Roles updated for ${editingUser.email}`, 'success');
      refetch();
      setEditingUser(null);
    } catch (err: unknown) {
      addToast(getErrorMessage(err, 'Failed to update roles'), 'error');
    } finally {
      setUpdating(false);
    }
  };

  const toggleRoleSelection = (role: UserRole) => {
    if (selectedRoles.includes(role)) {
      setSelectedRoles(selectedRoles.filter((r) => r !== role));
    } else {
      setSelectedRoles([...selectedRoles, role]);
    }
  };

  const availableRoles: UserRole[] = ['Candidate', 'Recruiter', 'HiringManager', 'Admin'];

  const columns: Column<AdminUserItem>[] = [
    {
      header: 'User Email',
      accessor: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u.email || 'User'} />
          <div>
            <span className="font-medium text-brand-950 text-[15px] block">{u.email}</span>
            <span className="text-sm text-brand-500">ID: {u.id}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Assigned Roles',
      accessor: (u) => (
        <div className="flex flex-wrap gap-1">
          {u.roles?.map((r) => (
            <span
              key={r}
              className="rounded-full bg-mist-100 px-3 py-1 text-sm"
            >
              {readable(r)}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: 'Account Status',
      accessor: (u) => (
        <Badge variant={u.isActive ? 'success' : 'danger'} size="sm">
          {u.isActive ? 'Enabled' : 'Disabled'}
        </Badge>
      ),
    },
    {
      header: 'Created Date',
      accessor: (u) => {
        const dateStr = u.createdAtUtc || u.createdAt;
        return (
          <span className="text-[15px] text-brand-500">
            {dateStr ? new Date(dateStr).toLocaleDateString() : 'N/A'}
          </span>
        );
      },
    },
    {
      header: 'Actions',
      accessor: (u) => {
        const isSelf = currentUser?.id === u.id;
        return (
          <div className="flex flex-wrap items-center xl:justify-end gap-2 xl:flex-nowrap">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Shield className="w-3.5 h-3.5" />}
              onClick={() => handleOpenRoleModal(u)}
            >
              Roles
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className={u.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}
              leftIcon={u.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
              onClick={() => handleToggleStatus(u)}
              disabled={isSelf}
              title={isSelf ? 'Cannot disable your own account' : undefined}
            >
              {u.isActive ? 'Disable' : 'Enable'}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => setUserToDelete(u)}
              disabled={isSelf}
              title={isSelf ? 'Cannot delete your own account' : undefined}
            >
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Users" text="Give people roles and manage their accounts." />

      {/* Search */}
      <div className="flex items-center justify-between">
        <div className="w-full md:w-96">
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            leftIcon={<Search className="w-4 h-4 text-brand-500" />}
          />
        </div>
      </div>

      {/* Table */}
      <DataTable<AdminUserItem>
        columns={columns}
        data={users}
        isLoading={isLoading}
        errorMessage={isError ? getErrorMessage(error, 'Failed to load users.') : undefined}
        onRetry={refetch}
        page={page}
        totalPages={data?.pagination?.totalPages}
        onPageChange={setPage}
        keyExtractor={(item) => item.id}
        emptyMessage="No system users found."
      />

      {/* Role Edit Modal */}
      {editingUser && (
        <Modal
          isOpen={!!editingUser}
          onClose={() => setEditingUser(null)}
          title={`Assign Roles: ${editingUser.email}`}
          maxWidth="md"
        >
          <form onSubmit={handleSaveRoles} className="space-y-4">
            <p className="text-[15px] text-brand-500">
              Select one or more security roles to grant permissions across the microservices platform.
            </p>

            <div className="space-y-2">
              {availableRoles.map((role) => {
                const isChecked = selectedRoles.includes(role);
                return (
                  <div
                    key={role}
                    onClick={() => toggleRoleSelection(role)}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-brand-50/70 border-brand-300 text-brand-900'
                        : 'bg-white border-mist-200 text-brand-700 hover:border-mist-300'
                    }`}
                  >
                    <span className="font-medium text-[15px]">{role}</span>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                        isChecked
                          ? 'bg-brand-600 border-brand-600 text-white'
                          : 'border-mist-300 bg-white'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditingUser(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={updating}>
                Save User Roles
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete User Confirmation Modal */}
      {userToDelete && (
        <Modal
          isOpen={!!userToDelete}
          onClose={() => setUserToDelete(null)}
          title="Delete User Account"
          maxWidth="md"
        >
          <div className="space-y-4">
            <div className="p-3 bg-red-50 rounded-2xl border border-red-200 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-[15px] text-red-800">
                <p className="font-medium mb-0.5">Warning: This action cannot be undone</p>
                <p>
                  Permanently deletes this user account, removes all role assignments, and revokes active sessions.
                </p>
              </div>
            </div>

            <p className="text-[15px] text-brand-600">
              Are you sure you want to delete user <strong className="text-brand-950 font-medium">{userToDelete.email}</strong>?
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setUserToDelete(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                isLoading={deleting}
                onClick={handleConfirmDelete}
              >
                Delete User
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
