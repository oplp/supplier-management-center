import React from 'react';
import { Building2, Users, Lock } from 'lucide-react';

interface LoginViewProps {
  loginUsername: string;
  setLoginUsername: (val: string) => void;
  loginPassword: string;
  setLoginPassword: (val: string) => void;
  handleLogin: (e: React.FormEvent) => void;
  isLoading: boolean;
  loginError: string;
}

export const LoginView: React.FC<LoginViewProps> = ({
  loginUsername, setLoginUsername, loginPassword, setLoginPassword, handleLogin, isLoading, loginError
}) => (
  <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md animate-fade-in">
          <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Building2 className="w-8 h-8 text-white" />
              </div>
          </div>
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">供应商管理中心</h2>
          <p className="text-center text-gray-500 mb-8 text-sm">请输入云端账号以继续</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">账号</label>
                  <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                      <input 
                          type="text" 
                          value={loginUsername}
                          onChange={(e) => setLoginUsername(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                          placeholder="请输入用户名"
                      />
                  </div>
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
                  <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                      <input 
                          type="password" 
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                          placeholder="请输入密码"
                      />
                  </div>
              </div>
              {loginError && <div className="text-red-500 text-xs text-center bg-red-50 p-2 rounded border border-red-100">{loginError}</div>}
              <button type="submit" disabled={isLoading} className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-sm disabled:opacity-50">
                  {isLoading ? '正在登录...' : '立即登录'}
              </button>
          </form>
          <div className="mt-6 pt-6 border-t border-gray-100 text-center text-xs text-gray-400">
              <p>资产服务中心供应商管理系统</p>
              <p className="mt-1"></p>
              <p className="mt-1">默认访客: guest / 123456</p>
          </div>
      </div>
  </div>
);
