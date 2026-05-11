/** Kullanıcı yönetimi sayfası */
'use client';

import { useState, useCallback, useEffect } from 'react';
import { UserPlus, Link2 } from 'lucide-react';
import UserTable from '@/components/dashboard/tables/UserTable';
import type { DashboardUser, UserRole } from '@/types/analytics';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'doorwin_dashboard_users';

function loadUsers(): DashboardUser[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch { return []; }
}

function saveUsers(users: DashboardUser[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export default function UsersPage() {
  const [users, setUsers] = useState<DashboardUser[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('VIEWER');

  // localStorage'dan yükle
  useEffect(() => { setUsers(loadUsers()); }, []);

  // Değişiklikleri kaydet
  useEffect(() => { if (users.length > 0) saveUsers(users); }, [users]);

  const handleUpdateRole = useCallback((id: string, role: UserRole) => {
    setUsers((prev) => {
      const updated = prev.map((u) => u.id === id ? { ...u, role } : u);
      saveUsers(updated);
      return updated;
    });
    toast.success('Rol güncellendi');
  }, []);

  const handleDelete = useCallback((id: string) => {
    setUsers((prev) => {
      const updated = prev.filter((u) => u.id !== id);
      saveUsers(updated);
      return updated;
    });
    toast.success('Kullanıcı silindi');
  }, []);

  const handleAdd = () => {
    if (!newEmail) { toast.error('E-posta gerekli'); return; }
    if (!newName) { toast.error('İsim gerekli'); return; }
    if (users.some((u) => u.email === newEmail)) { toast.error('Bu e-posta zaten kayıtlı'); return; }

    const user: DashboardUser = {
      id: `user-${Date.now()}`,
      email: newEmail,
      name: newName,
      role: newRole,
      lastLogin: null,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const updated = [...users, user];
    setUsers(updated);
    saveUsers(updated);
    setNewName('');
    setNewEmail('');
    setNewRole('VIEWER');
    setShowAddForm(false);
    toast.success('Kullanıcı eklendi');
  };

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(`${window.location.origin}/admin/dashboard?invite=true`);
    toast.success('Davet linki kopyalandı');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Kullanıcılar</h1>
          <p className="text-sm text-gray-500 mt-1">Panel erişimini ve rolleri yönetin</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyInvite}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <Link2 size={16} /> Davet Linki
          </button>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FF6B2C] text-white text-sm font-medium hover:bg-[#E85A1E] transition-colors"
          >
            <UserPlus size={16} /> Kullanıcı Ekle
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Yeni Kullanıcı Ekle</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="İsim *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400"
            />
            <input
              type="email"
              placeholder="E-posta *"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white"
            >
              <option value="VIEWER">Görüntüleyici</option>
              <option value="EDITOR">Editör</option>
              <option value="ADMIN">Yönetici</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={() => setShowAddForm(false)} className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
              İptal
            </button>
            <button onClick={handleAdd} className="px-4 py-2 rounded-lg bg-[#FF6B2C] text-white text-sm font-medium hover:bg-[#E85A1E]">
              Ekle
            </button>
          </div>
        </div>
      )}

      {users.length > 0 ? (
        <UserTable users={users} onUpdateRole={handleUpdateRole} onDelete={handleDelete} />
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-8 text-center">
          <p className="text-sm text-gray-400">Henüz kayıtlı kullanıcı yok. Yukarıdaki butonu kullanarak ekleyebilirsiniz.</p>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Rol Yetkileri</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-1">Yönetici</p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>Tam erişim</li>
              <li>Veri dışa aktarma</li>
              <li>Yorumlara yanıt</li>
              <li>Kullanıcı ve ayar yönetimi</li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">Editör</p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>Tam panel erişimi</li>
              <li>Veri dışa aktarma</li>
              <li>Yorumlara yanıt</li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Görüntüleyici</p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>Sadece panel görüntüleme</li>
              <li>Dışa aktarma veya işlem yok</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
