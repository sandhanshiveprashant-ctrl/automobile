import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Users } from 'lucide-react';
import * as authApi from '../../api/authApi.js';
import EmptyState from '../../components/common/EmptyState.jsx';
import { TableSkeleton } from '../../components/common/Skeleton.jsx';
import { getApiError } from '../../utils/apiError.js';
import { formatDate, titleCase } from '../../utils/formatters.js';
import { btnDanger, btnSecondary, inputClass, tableWrap, tdClass, thClass } from '../../utils/ui.js';

const ROLES = ['customer', 'mechanic', 'admin'];

export default function ManageUsers() {
  const [users, setUsers] = useState(null);
  const [roleFilter, setRoleFilter] = useState('');

  const load = () =>
    authApi
      .fetchUsers(roleFilter ? { role: roleFilter } : {})
      .then((res) => setUsers(res.data.data.users))
      .catch((err) => {
        toast.error(getApiError(err));
        setUsers([]);
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  const handleRole = async (id, role) => {
    try {
      await authApi.updateUserRole(id, role);
      toast.success(`Role updated to ${titleCase(role)}`);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleStatus = async (id) => {
    try {
      await authApi.updateUserStatus(id);
      toast.success('Account status updated');
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Manage users</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage customer, mechanic, and admin accounts.
          </p>
        </div>
        <select
          className={`${inputClass} w-44`}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter users by role"
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>{titleCase(r)}</option>
          ))}
        </select>
      </div>

      {users && users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="No accounts match the selected role filter."
        />
      ) : (
        <div className={tableWrap}>
          {!users ? (
            <TableSkeleton cols={6} />
          ) : (
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/80">
                <tr>
                  <th className={thClass}>Name</th>
                  <th className={thClass}>Email</th>
                  <th className={thClass}>Joined</th>
                  <th className={thClass}>Role</th>
                  <th className={thClass}>Status</th>
                  <th className={`${thClass} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30">
                    <td className={`${tdClass} font-medium text-slate-900 dark:text-white`}>{u.name}</td>
                    <td className={`${tdClass} text-slate-500 dark:text-slate-400`}>{u.email}</td>
                    <td className={`${tdClass} whitespace-nowrap text-xs sm:text-sm`}>{formatDate(u.createdAt)}</td>
                    <td className={tdClass}>
                      <select
                        className={`${inputClass} w-32 py-1.5 text-xs`}
                        value={u.role}
                        onChange={(e) => handleRole(u._id, e.target.value)}
                        aria-label={`Change role for ${u.name}`}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{titleCase(r)}</option>
                        ))}
                      </select>
                    </td>
                    <td className={tdClass}>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.isActive
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className={`${tdClass} text-right`}>
                      <button
                        type="button"
                        className={u.isActive ? btnDanger : `${btnSecondary} px-3 py-1.5`}
                        onClick={() => handleStatus(u._id)}
                      >
                        {u.isActive ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
