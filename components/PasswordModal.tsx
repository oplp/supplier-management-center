import React from 'react';
import { X as XIcon } from 'lucide-react';
import { AppUser } from '../types';
import { supabase } from '../services/supabase';

interface PasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AppUser;
  setUser: React.Dispatch<React.SetStateAction<AppUser | null>>;
  showNotification: (msg: string, type?: 'success'|'error') => void;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({
  isOpen, onClose, currentUser, setUser, showNotification
}) => {
  const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault(); 
      const formData = new FormData(e.currentTarget);
      const oldPass = formData.get('oldPassword') as string;
      const newPass = formData.get('newPassword') as string;
      const confirmPass = formData.get('confirmPassword') as string;

      if (oldPass !== currentUser.password) { alert('旧密码错误'); return; }
      if (newPass !== confirmPass) { alert('两次输入的新密码不一致'); return; }
      
      const { error } = await supabase.from('app_users').update({ password: newPass }).eq('id', currentUser.id);
      if (!error) {
          onClose(); 
          setUser({...currentUser, password: newPass}); 
          showNotification('密码修改成功');
      } else {
          alert('修改失败: ' + error.message);
      }
  };

  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <h3 className="text-lg font-bold text-gray-800">修改登录密码</h3>
                  <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><XIcon className="w-5 h-5"/></button>
              </div>
              <form onSubmit={handleChangePassword} className="p-6 space-y-4">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">当前旧密码</label>
                      <input name="oldPassword" type="password" required className="w-full px-3 py-2 border border-gray-300 rounded text-sm"/>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">新密码</label>
                      <input name="newPassword" type="password" required className="w-full px-3 py-2 border border-gray-300 rounded text-sm"/>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">确认新密码</label>
                      <input name="confirmPassword" type="password" required className="w-full px-3 py-2 border border-gray-300 rounded text-sm"/>
                  </div>
                  <div className="pt-4 flex justify-end gap-3">
                      <button type="button" onClick={onClose} className="px-4 py-2 border rounded text-sm hover:bg-gray-50">取消</button>
                      <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">确认修改</button>
                  </div>
              </form>
          </div>
      </div>
  );
};
