import React, { useState } from 'react';
import { HardDrive, Shield, Activity, Trash2 } from 'lucide-react';
import { Supplier } from '../types';

export interface SystemLog {
  id: string;
  type: 'login' | 'operation';
  action: string;
  user: string;
  detail: string;
  time: string;
}

interface SystemManagementViewProps {
  suppliers: Supplier[];
  logs: SystemLog[];
  clearLogs: () => void;
}

export const SystemManagementView: React.FC<SystemManagementViewProps> = ({ suppliers, logs, clearLogs }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'operation'>('login');

  // Calculate Storage
  const totalStorageMB = suppliers.reduce((acc, s) => {
      return acc + s.documents.reduce((dAcc, doc) => {
          const match = doc.size.match(/([\d.]+)/);
          return dAcc + (match ? parseFloat(match[1]) : 0);
      }, 0);
  }, 0);

  const formatStorage = (mb: number) => {
      if (mb > 1024) return (mb / 1024).toFixed(2) + ' GB';
      return mb.toFixed(2) + ' MB';
  }

  const filteredLogs = logs.filter(l => l.type === activeTab).sort((a,b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  return (
    <div className="animate-fade-in flex flex-col h-full space-y-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-none">
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm mb-1">云端存储总占用</p>
                    <p className="text-2xl font-bold text-gray-800">{formatStorage(totalStorageMB)}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg"><HardDrive className="w-6 h-6 text-blue-600"/></div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm mb-1">安全登录日志</p>
                    <p className="text-2xl font-bold text-gray-800">{logs.filter(l=>l.type==='login').length}</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg"><Shield className="w-6 h-6 text-green-600"/></div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm mb-1">操作审计日志</p>
                    <p className="text-2xl font-bold text-gray-800">{logs.filter(l=>l.type==='operation').length}</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg"><Activity className="w-6 h-6 text-purple-600"/></div>
            </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col flex-1 min-h-0">
             <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 flex-none">
                  <div className="flex gap-4">
                      <button onClick={() => setActiveTab('login')} className={`text-sm font-bold pb-1 border-b-2 transition-colors ${activeTab==='login' ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-gray-700'}`}>登录日志</button>
                      <button onClick={() => setActiveTab('operation')} className={`text-sm font-bold pb-1 border-b-2 transition-colors ${activeTab==='operation' ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-gray-700'}`}>操作日志</button>
                  </div>
                  <button onClick={clearLogs} className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-3 h-3"/> 清空本地日志</button>
             </div>
             <div className="flex-1 overflow-auto">
                 <table className="w-full text-left text-sm relative">
                    <thead className="bg-gray-50 border-b text-gray-600 sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="px-6 py-3 bg-gray-50">时间</th>
                            <th className="px-6 py-3 bg-gray-50">操作人</th>
                            <th className="px-6 py-3 bg-gray-50">动作</th>
                            <th className="px-6 py-3 bg-gray-50">详情</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredLogs.map(log => (
                            <tr key={log.id} className="hover:bg-gray-50">
                                <td className="px-6 py-3 text-gray-500 font-mono text-xs">{log.time}</td>
                                <td className="px-6 py-3 font-medium text-gray-800">{log.user}</td>
                                <td className="px-6 py-3 text-gray-800">{log.action}</td>
                                <td className="px-6 py-3 text-gray-500 truncate max-w-xs" title={log.detail}>{log.detail}</td>
                            </tr>
                        ))}
                        {filteredLogs.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-gray-400">暂无日志记录</td></tr>}
                    </tbody>
                 </table>
             </div>
        </div>
    </div>
  );
};