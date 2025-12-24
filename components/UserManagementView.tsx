import React from 'react';
import { Settings, Plus } from 'lucide-react';
import { AppUser } from '../types';
import { supabase } from '../services/supabase';

interface UserManagementViewProps {
  users: AppUser[];
  currentUser: AppUser;
  setIsUserModalOpen: (val: boolean) => void;
  setCurrentUserInModal: (u: AppUser) => void;
  fetchUsers: () => void;
  showNotification: (msg: string, type?: 'success' | 'error') => void;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  users, currentUser, setIsUserModalOpen, setCurrentUserInModal, fetchUsers, showNotification
}) => {
  const handleOpenUserModal = (user: AppUser | null = null) => {
      if (user) {
          setCurrentUserInModal(user);
      } else {
          setCurrentUserInModal({id:'new', username: '', name: '', role:'viewer'});
      }
      setIsUserModalOpen(true);
  };

  const handleDeleteUser = async (id: string | number) => { 
      if(window.confirm('确定要删除该用户吗?')) { 
          const { error } = await supabase.from('app_users').delete().eq('id', id); 
          if (!error) {
              fetchUsers(); 
              showNotification('用户已删除');
          } else {
              showNotification('删除失败: ' + error.message, 'error');
          }
      } 
  };

  return (
    <div className="animate-fade-in flex flex-col h-full space-y-4">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex-none">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Settings className="w-5 h-5 text-gray-600"/> 系统用户管理</h2>
          <button onClick={() => handleOpenUserModal()} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"><Plus className="w-4 h-4"/> 新增用户</button>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col flex-1 min-h-0">
          <div className="overflow-auto flex-1">
            <table className="w-full text-left text-sm relative">
                <thead className="bg-gray-50 border-b text-gray-600 sticky top-0 z-10 shadow-sm">
                    <tr>
                        <th className="px-6 py-4 bg-gray-50">姓名</th>
                        <th className="px-6 py-4 bg-gray-50">账号/用户名</th>
                        <th className="px-6 py-4 bg-gray-50">角色权限</th>
                        <th className="px-6 py-4 bg-gray-50">当前状态</th>
                        <th className="px-6 py-4 text-right bg-gray-50">操作</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {users.map(u => (
                        <tr key={u.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-gray-800">{u.name}</td>
                            <td className="px-6 py-4 text-gray-500">{u.username}</td>
                            <td className="px-6 py-4">
                                {u.role === 'admin' ? 
                                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs border border-purple-200 font-bold">管理员</span> : 
                                    u.role === 'operator' ?
                                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs border border-blue-200 font-bold">操作员</span> :
                                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs border border-gray-200">普通访客</span>
                                }
                            </td>
                            <td className="px-6 py-4"><span className="text-green-600 text-xs flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> 正常</span></td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <button onClick={() => handleOpenUserModal(u)} className="text-blue-600 hover:underline">编辑/重置密码</button>
                                    {u.id !== currentUser.id && <button onClick={() => handleDeleteUser(u.id)} className="text-red-500 hover:underline">删除</button>}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
      </div>
      <div className="text-xs text-gray-400 text-center p-2 bg-gray-50 rounded border border-gray-200 flex-none">注：用户数据已同步至 Supabase 云端数据库 (app_users 表)。</div>
    </div>
  );
};