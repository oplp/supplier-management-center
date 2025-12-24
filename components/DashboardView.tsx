import React, { useState } from 'react';
import { 
  Users, CheckCircle, Clock, AlertCircle, TrendingUp, TrendingDown, 
  ChevronDown, Building2 
} from 'lucide-react';
import { Supplier, BusinessSegment } from '../types';
import { StatusBadge, getDaysRemaining } from './UiComponents';
import { BUSINESS_SEGMENTS } from '../constants';

interface DashboardViewProps {
  suppliers: Supplier[];
  setCurrentView: (view: string) => void;
  openEditModal: (supplier?: Supplier) => void;
  canEdit: boolean;
  setSearchTerm: (term: string) => void;
  setFilterStatus: (status: string[]) => void;
  setFilterGroup: (val: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  suppliers, setCurrentView, openEditModal, canEdit, setSearchTerm, setFilterStatus, setFilterGroup
}) => {
  const [dashboardSegmentFilter, setDashboardSegmentFilter] = useState('all');
  const [dashboardYear, setDashboardYear] = useState(new Date().getFullYear().toString());
  const [riskFilterType, setRiskFilterType] = useState('all_risk'); // 'all_risk', 'expiring', 'expired', 'unsigned'

  const dbFiltered = suppliers.filter(s => dashboardSegmentFilter === 'all' || (s.businessSegments && s.businessSegments.includes(dashboardSegmentFilter)));

  const total = dbFiltered.length;
  const active = dbFiltered.filter(s => s.status === 'active').length;
  const pending = dbFiltered.filter(s => s.status === 'pending').length;
  const groupCount = dbFiltered.filter(s => s.isGroupSupplier).length;
  
  // Risk Logic
  const riskSuppliers = dbFiltered.filter(s => {
    if (s.status === 'blacklisted') return false;
    
    const hasContract = !!s.contractEnd;
    // If hasContract is false, days is meaningless (returns 9999).
    const days = hasContract ? getDaysRemaining(s.contractEnd) : -9999; 
    
    const isExpiring = hasContract && days >= 0 && days < 60;
    const isExpired = hasContract && days < 0;
    const isUnsigned = !hasContract;

    if (riskFilterType === 'all_risk') return isExpiring || isExpired || isUnsigned;
    if (riskFilterType === 'expiring') return isExpiring;
    if (riskFilterType === 'expired') return isExpired;
    if (riskFilterType === 'unsigned') return isUnsigned;
    
    return false;
  });
  
  // Count purely for the statistic card (defaulting to overall risk: Expiring + Expired + Unsigned)
  const riskCount = dbFiltered.filter(s => {
      if (s.status === 'blacklisted') return false;
      const hasContract = !!s.contractEnd;
      const days = hasContract ? getDaysRemaining(s.contractEnd) : -9999;
      return (hasContract && days < 60) || !hasContract;
  }).length;
  
  const pendingList = dbFiltered.filter(s => s.status === 'pending');

  const availableYears = Array.from(new Set([
      ...dbFiltered.map(s => s.entryDate ? s.entryDate.substring(0, 4) : null),
      ...dbFiltered.map(s => s.exitDate ? s.exitDate.substring(0, 4) : null),
      new Date().getFullYear().toString()
  ])).filter(y => y).sort().reverse() as string[];

  const newInYearCount = dbFiltered.filter(s => s.entryDate && s.entryDate.startsWith(dashboardYear)).length;
  const exitInYearCount = dbFiltered.filter(s => s.exitDate && s.exitDate.startsWith(dashboardYear)).length;

  // Requirement 6: Click handlers
  const handleCardClick = (type: 'total' | 'active' | 'pending' | 'group' | 'risk') => {
      setSearchTerm('');
      setFilterGroup('all');
      setFilterStatus([]);

      if (type === 'risk') {
          // Scroll to risk section
          const el = document.getElementById('risk-warning-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
          return;
      }

      // Prepare filters for other types
      if (type === 'active') setFilterStatus(['active']);
      if (type === 'pending') setFilterStatus(['pending']);
      if (type === 'group') setFilterGroup('yes');
      
      setCurrentView('list');
  };

  return (
    <div className="animate-fade-in space-y-6 h-full overflow-y-auto pr-1">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-700">数据范围:</span>
            <div className="relative">
                  <select
                    value={dashboardSegmentFilter}
                    onChange={(e) => setDashboardSegmentFilter(e.target.value)}
                    className="appearance-none w-32 px-3 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                    <option value="all">所有板块</option>
                    {BUSINESS_SEGMENTS.map(seg => <option key={seg.id} value={seg.id}>{seg.label}</option>)}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                    <ChevronDown className="w-4 h-4" />
                </div>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-700">年度统计:</span>
            <select 
                value={dashboardYear}
                onChange={(e) => setDashboardYear(e.target.value)}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2"
            >
                {availableYears.map(year => <option key={year} value={year}>{year}年</option>)}
            </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div onClick={() => handleCardClick('total')} className="cursor-pointer bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center transform transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:scale-95">
            <div><p className="text-gray-500 text-sm mb-1">供应商总数</p><p className="text-3xl font-bold text-gray-800">{total}</p></div>
            <div className="p-3 bg-blue-50 rounded-lg"><Users className="w-6 h-6 text-blue-600"/></div>
        </div>
        <div onClick={() => handleCardClick('active')} className="cursor-pointer bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center transform transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:scale-95">
            <div><p className="text-gray-500 text-sm mb-1">合作中</p><p className="text-3xl font-bold text-green-600">{active}</p></div>
            <div className="p-3 bg-green-50 rounded-lg"><CheckCircle className="w-6 h-6 text-green-600"/></div>
        </div>
        <div onClick={() => handleCardClick('pending')} className="cursor-pointer bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center transform transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:scale-95">
            <div><p className="text-gray-500 text-sm mb-1">待审核</p><p className="text-3xl font-bold text-yellow-600">{pending}</p></div>
            <div className="p-3 bg-yellow-50 rounded-lg"><Clock className="w-6 h-6 text-yellow-600"/></div>
        </div>
        <div onClick={() => handleCardClick('group')} className="cursor-pointer bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center transform transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:scale-95">
            <div><p className="text-gray-500 text-sm mb-1">集团供应商</p><p className="text-3xl font-bold text-purple-600">{groupCount}</p></div>
            <div className="p-3 bg-purple-50 rounded-lg"><Building2 className="w-6 h-6 text-purple-600"/></div>
        </div>
        <div onClick={() => handleCardClick('risk')} className="cursor-pointer bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center transform transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:scale-95">
            <div><p className="text-gray-500 text-sm mb-1">风险预警</p><p className="text-3xl font-bold text-red-600">{riskCount}</p></div>
            <div className="p-3 bg-red-50 rounded-lg"><AlertCircle className="w-6 h-6 text-red-600"/></div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-gray-800 font-bold">{dashboardYear}年 数据变动分析</span>
          </div>
        <div className="flex gap-8">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-full"><TrendingUp className="w-4 h-4 text-green-600"/></div>
                <div>
                    <p className="text-xs text-gray-500">{dashboardYear}年 新增</p>
                    <p className="text-lg font-bold text-gray-800">{newInYearCount} <span className="text-xs font-normal text-gray-400">家</span></p>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-full"><TrendingDown className="w-4 h-4 text-red-600"/></div>
                <div>
                    <p className="text-xs text-gray-500">{dashboardYear}年 退出/减少</p>
                    <p className="text-lg font-bold text-gray-800">{exitInYearCount} <span className="text-xs font-normal text-gray-400">家</span></p>
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            {/* Pending List */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2"><Clock className="w-4 h-4 text-yellow-600"/> 待审核供应商</h3>
                    <button onClick={() => { setSearchTerm(''); setFilterStatus(['pending']); setCurrentView('list'); }} className="text-xs text-blue-600 hover:underline">去处理 &rarr;</button>
                </div>
                <div className="flex-1 overflow-auto max-h-[300px]">
                    {pendingList.length === 0 ? (
                        <div className="p-8 text-center text-gray-400 text-sm">暂无待审核项</div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                                <tr><th className="px-6 py-3">供应商</th><th className="px-6 py-3">提交时间</th><th className="px-6 py-3">联系人</th><th className="px-6 py-3 text-right">操作</th></tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pendingList.map(s => (
                                    <tr key={s.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-3 font-medium text-gray-800">{s.name}</td>
                                        <td className="px-6 py-3 text-gray-500">{s.entryDate}</td>
                                        <td className="px-6 py-3 text-gray-500">{s.contact}</td>
                                        <td className="px-6 py-3 text-right">
                                            {canEdit && <button onClick={() => openEditModal(s)} className="text-blue-600 hover:text-blue-800 text-xs font-medium border border-blue-200 bg-blue-50 px-2 py-1 rounded">审核</button>}
                                            {!canEdit && <button onClick={() => openEditModal(s)} className="text-gray-500 hover:text-gray-700 text-xs font-medium border border-gray-200 bg-gray-50 px-2 py-1 rounded">查看</button>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Expiring List */}
            <div id="risk-warning-section" className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <div className="flex items-center gap-4">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2"><AlertCircle className="w-4 h-4 text-red-500"/> 风险预警</h3>
                        <div className="relative">
                            <select 
                                value={riskFilterType} 
                                onChange={(e) => setRiskFilterType(e.target.value)}
                                className="appearance-none bg-red-50 border border-red-100 text-red-700 text-xs rounded px-2 py-1 pr-6 focus:ring-2 focus:ring-red-500 focus:outline-none"
                            >
                                <option value="all_risk">全部预警</option>
                                <option value="expiring">近期到期</option>
                                <option value="expired">已过期</option>
                                <option value="unsigned">未签订</option>
                            </select>
                            <ChevronDown className="w-3 h-3 text-red-400 absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none"/>
                        </div>
                    </div>
                    <button onClick={() => setCurrentView('list')} className="text-xs text-blue-600 hover:underline">查看全部 &rarr;</button>
                </div>
                <div className="flex-1 overflow-auto">
                    {riskSuppliers.length === 0 ? (
                        <div className="p-8 text-center text-gray-400 text-sm">暂无相关预警</div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                                <tr><th className="px-6 py-3">供应商</th><th className="px-6 py-3">状态</th><th className="px-6 py-3">到期时间</th><th className="px-6 py-3">剩余天数</th></tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {riskSuppliers.map(s => {
                                    const hasContract = !!s.contractEnd;
                                    const days = hasContract ? getDaysRemaining(s.contractEnd) : null;
                                    
                                    let daysText = <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200">未签订合同</span>;
                                    
                                    if (hasContract && days !== null) {
                                        if (days < 0) {
                                            daysText = (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                                                    已逾期 {Math.abs(days)} 天
                                                </span>
                                            );
                                        } else {
                                            daysText = (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 border border-orange-200">
                                                    剩余 {days} 天
                                                </span>
                                            );
                                        }
                                    }

                                    return (
                                        <tr key={s.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-3 font-medium text-gray-800">{s.name}</td>
                                            <td className="px-6 py-3"><StatusBadge status={s.status}/></td>
                                            <td className="px-6 py-3 text-gray-500">{s.contractEnd || '-'}</td>
                                            <td className="px-6 py-3">{daysText}</td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
        
        {/* Status Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col h-fit">
            <h3 className="font-bold text-gray-800 mb-6">供应商状态分布</h3>
            <div className="space-y-4 flex-1">
                {[
                    { label: '合作中', count: active, color: 'bg-green-500', bg: 'bg-green-100' },
                    { label: '待审核', count: pending, color: 'bg-yellow-500', bg: 'bg-yellow-100' },
                    { label: '已过期/拉黑', count: total - active - pending, color: 'bg-red-500', bg: 'bg-red-100' }
                ].map((item) => (
                    <div key={item.label}>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">{item.label}</span>
                            <span className="font-bold text-gray-800">{Math.round((item.count/total)*100 || 0)}% ({item.count})</span>
                        </div>
                        <div className={`w-full h-2.5 rounded-full ${item.bg}`}>
                            <div className={`h-2.5 rounded-full ${item.color}`} style={{ width: `${total ? (item.count/total)*100 : 0}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
            {canEdit && (
                <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                    <button onClick={() => openEditModal()} className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors">快速新增供应商</button>
                </div>
            )}
        </div>
      </div>
      <div className="h-6"></div> {/* Spacer for bottom scroll */}
    </div>
  );
};