import React from 'react';
import { X as XIcon } from 'lucide-react';
import { AppUser } from '../types';
import { supabase } from '../services/supabase';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  userInModal: AppUser;
  fetchUsers: () => void;
  showNotification: (msg: string, type?: 'success'|'error') => void;
}

export const UserModal: React.FC<UserModalProps> = ({
  isOpen, onClose, userInModal, fetchUsers, showNotification
}) => {
  const handleSaveUser = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      
      const updates: Partial<AppUser> = {
          name: formData.get('name') as string,
          role: formData.get('role') as AppUser['role'],
      };
      
      const password = formData.get('password') as string;
      if (password) {
          updates.password = password;
      }

      try {
          if (userInModal.id === 'new') {
              const username = formData.get('username') as string;
              if (!username) throw new Error("登录账号不能为空");
              
              const { data: existing } = await supabase.from('app_users').select('id').eq('username', username).single();
              if (existing) throw new Error("用户名已存在");

              const { error } = await supabase.from('app_users').insert([{ ...updates, username }]);
              if (error) throw error;
          } else {
              const { error } = await supabase.from('app_users').update(updates).eq('id', userInModal.id);
              if (error) throw error;
          }
          onClose(); 
          fetchUsers(); 
          showNotification('用户数据已更新');
      } catch (err: unknown) {
          alert('保存失败: ' + (err instanceof Error ? err.message : String(err)));
      }
  };

  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <h3 className="text-lg font-bold text-gray-800">{userInModal.id === 'new' ? '新增用户' : '编辑用户'}</h3>
                  <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><XIcon className="w-5 h-5"/></button>
              </div>
              <form onSubmit={handleSaveUser} className="p-6 space-y-4">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
                      <input name="name" required defaultValue={userInModal.name} className="w-full px-3 py-2 border border-gray-300 rounded text-sm"/>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">登录账号</label>
                      <input name="username" required defaultValue={userInModal.username} disabled={userInModal.id !== 'new'} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100"/>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">密码 {userInModal.id !== 'new' && <span className="text-gray-400 font-normal">(留空保持不变)</span>}</label>
                      <input name="password" type="text" required={userInModal.id === 'new'} className="w-full px-3 py-2 border border-gray-300 rounded text-sm" placeholder={userInModal.id !== 'new' ? "如需重置密码请在此输入" : ""}/>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">角色权限</label>
                      <select name="role" defaultValue={userInModal.role} className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-white">
                          <option value="admin">管理员 (完全控制权限)</option>
                          <option value="operator">操作员 (管理表格权限)</option>
                          <option value="viewer">访客 (仅查看权限)</option>
                      </select>
                  </div>
                  <div className="pt-4 flex justify-end gap-3">
                      <button type="button" onClick={onClose} className="px-4 py-2 border rounded text-sm hover:bg-gray-50">取消</button>
                      <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">保存</button>
                  </div>
              </form>
          </div>
      </div>
  );
};
