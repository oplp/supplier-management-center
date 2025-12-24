import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Search, ChevronDown, Filter, Check, ArrowUpDown, ArrowUp, ArrowDown,
  Download, Edit2, Trash2 as Trash2Icon
} from 'lucide-react';
import { Supplier } from '../types';
import { BUSINESS_SEGMENTS } from '../constants';
import { StatusBadge } from './UiComponents';

interface SupplierListViewProps {
  suppliers: Supplier[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterStatus: string[];
  setFilterStatus: React.Dispatch<React.SetStateAction<string[]>>;
  openEditModal: (supplier?: Supplier) => void;
  handleDownloadProfile: (supplier: Supplier) => void;
  handleDeleteSupplier: (id: string | number) => void;
  canEdit: boolean;
  isDownloading: boolean;
  handleExportList: () => void;
  filterGroup: string;
  setFilterGroup: React.Dispatch<React.SetStateAction<string>>;
}

export const SupplierListView: React.FC<SupplierListViewProps> = ({
  suppliers, searchTerm, setSearchTerm, filterStatus, setFilterStatus,
  openEditModal, handleDownloadProfile, handleDeleteSupplier, canEdit, isDownloading,
  filterGroup, setFilterGroup
}) => {
  const [filterSegment, setFilterSegment] = useState('all');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'entryDate', direction: 'desc' });
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [filterRef]);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter(supplier => {
        const matchesSearch = (supplier.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                              (supplier.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                              (supplier.code || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus.length === 0 || filterStatus.includes(supplier.status);
        const matchesSegment = filterSegment === 'all' || (supplier.businessSegments && supplier.businessSegments.includes(filterSegment));
        
        let matchesGroup = true;
        if (filterGroup === 'yes') matchesGroup = supplier.isGroupSupplier === true;
        if (filterGroup === 'no') matchesGroup = supplier.isGroupSupplier === false;

        return matchesSearch && matchesStatus && matchesSegment && matchesGroup;
    });
  }, [suppliers, searchTerm, filterStatus, filterSegment, filterGroup]);

  const sortedSuppliers = useMemo(() => {
    let sortableItems = [...filteredSuppliers];
    if (sortConfig.key) {
        sortableItems.sort((a, b) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let aValue = (a as any)[sortConfig.key] || '';
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let bValue = (b as any)[sortConfig.key] || '';
            
            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }
    return sortableItems;
  }, [filteredSuppliers, sortConfig]);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
        direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleFilterToggle = (val: string) => {
    if (val === 'all') setFilterStatus([]);
    else setFilterStatus(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]);
  };

  const SortIcon = ({ columnKey }: { columnKey: string }) => {
      if (sortConfig.key !== columnKey) return <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-50" />;
      if (sortConfig.direction === 'asc') return <ArrowUp className="w-3 h-3 text-blue-600" />;
      return <ArrowDown className="w-3 h-3 text-blue-600" />;
  };

  const statusOptions = [
    { value: 'active', label: '合作中' },
    { value: 'pending', label: '审核中' },
    { value: 'expired', label: '已过期' },
    { value: 'blacklisted', label: '已拉黑' },
  ];

  // Helper to render checklist
  const ChecklistCell = ({ supplier }: { supplier: Supplier }) => {
      const checklistItems = [
          { id: 'info_reg_form', label: '信息表' },
          { id: 'license', label: '执照' },
          { id: 'permit', label: '许可证' },
          { id: 'legal_rep_id', label: '法人身份证' },
          { id: 'bank_account', label: '开户' },
          { id: 'contact_id', label: '负责人证' },
          { id: 'inspection_report', label: '考察报告' },
          { id: 'entry_process', label: '入库流程' },
          { id: 'contract', label: '合同' }, 
          { id: 'company_photos', label: '照片' },
      ];

      const otherDocs = supplier.documents.filter(d => !checklistItems.some(i => i.id === d.docCategory));

      // Check for no contract state
      const isNoContract = !supplier.contractEnd && !supplier.contractStart;

      return (
          <div className="flex flex-col gap-1 text-[10px]">
              <div className="flex flex-wrap gap-1">
                  {checklistItems.map(item => {
                      const hasDoc = supplier.documents.some(d => d.docCategory === item.id);
                      
                      // Special visual logic for contract if not signed
                      if (item.id === 'contract' && isNoContract) {
                          return (
                             <div key={item.id} className="px-1 rounded border flex items-center gap-0.5 bg-gray-100 border-gray-200 text-gray-400" title="未签订合同">
                                 <div className="w-2.5 h-2.5 rounded-full bg-gray-300"/>
                                 <span>{item.label}</span>
                             </div>
                          )
                      }

                      return (
                          <div key={item.id} className={`px-1 rounded border flex items-center gap-0.5 ${hasDoc ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-gray-100 text-gray-300'}`} title={item.label}>
                              {hasDoc ? <Check className="w-2.5 h-2.5"/> : <div className="w-2.5 h-2.5"/>}
                              <span>{item.label}</span>
                          </div>
                      )
                  })}
              </div>
              {otherDocs.length > 0 && (
                  <div className="text-gray-500 mt-1">
                      <span className="font-bold">其他: </span>
                      {otherDocs.map(d => d.name).join(', ')}
                  </div>
              )}
          </div>
      );
  };

  return (
    <div className="animate-fade-in flex flex-col h-full space-y-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center flex-none">
            <div className="relative w-full lg:w-80"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" /><input type="text" placeholder="搜索供应商..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"/></div>
            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                <div className="relative">
                    <select
                        value={filterGroup}
                        onChange={(e) => setFilterGroup(e.target.value)}
                        className="appearance-none w-32 px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">全部类型</option>
                        <option value="yes">集团供应商</option>
                        <option value="no">非集团</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                        <ChevronDown className="w-4 h-4" />
                    </div>
                </div>

                <div className="relative">
                    <select
                        value={filterSegment}
                        onChange={(e) => setFilterSegment(e.target.value)}
                        className="appearance-none w-32 px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">所有板块</option>
                        {BUSINESS_SEGMENTS.map(seg => <option key={seg.id} value={seg.id}>{seg.label}</option>)}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                        <ChevronDown className="w-4 h-4" />
                    </div>
                </div>
                
                <div className="relative" ref={filterRef}>
                    <button onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)} className={`flex items-center justify-between w-full md:w-40 px-3 py-2 text-sm border rounded-lg bg-white`}>
                        <div className="flex items-center gap-2 text-gray-700"><Filter className="w-4 h-4 text-gray-500"/> <span>{filterStatus.length===0?'状态':`已选 ${filterStatus.length}`}</span></div><ChevronDown className="w-4 h-4 text-gray-400"/>
                    </button>
                    {isFilterDropdownOpen && (
                        <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-xl z-20 p-2">
                            <div onClick={() => handleFilterToggle('all')} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer rounded"><div className={`w-4 h-4 border rounded flex items-center justify-center ${filterStatus.length===0?'bg-blue-600 border-blue-600':'border-gray-300'}`}>{filterStatus.length===0 && <Check className="w-3 h-3 text-white"/>}</div><span className="text-sm">全部显示</span></div>
                            <div className="h-px bg-gray-100 my-1"></div>
                            {statusOptions.map(opt => (<div key={opt.value} onClick={() => handleFilterToggle(opt.value)} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer rounded"><div className={`w-4 h-4 border rounded flex items-center justify-center ${filterStatus.includes(opt.value)?'bg-blue-600 border-blue-600':'border-gray-300'}`}>{filterStatus.includes(opt.value) && <Check className="w-3 h-3 text-white"/>}</div><span className="text-sm">{opt.label}</span></div>))}
                        </div>
                    )}
                </div>
            </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col flex-1 min-h-0">
            <div className="overflow-auto flex-1">
                <table className="w-full text-left text-sm text-gray-600 relative">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-700 font-semibold uppercase text-xs sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th onClick={() => handleSort('entryDate')} className="px-6 py-4 th-sortable bg-gray-50"><div className="flex items-center gap-1">入库时间 / 编码 <SortIcon columnKey="entryDate" /></div></th>
                            <th onClick={() => handleSort('name')} className="px-6 py-4 th-sortable bg-gray-50"><div className="flex items-center gap-1">供应商名称 / 类别 <SortIcon columnKey="name" /></div></th>
                            <th className="px-6 py-4 bg-gray-50">联系人</th>
                            <th onClick={() => handleSort('status')} className="px-6 py-4 th-sortable bg-gray-50"><div className="flex items-center gap-1">状态 <SortIcon columnKey="status" /></div></th>
                            <th className="px-6 py-4 bg-gray-50 w-1/4">供方资料清单</th>
                            <th className="px-6 py-4 text-right bg-gray-50">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {sortedSuppliers.length === 0 ? (<tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400">暂无数据 (云端为空或加载中)</td></tr>) : sortedSuppliers.map(s => (
                            <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4"><div className="font-mono text-gray-900">{s.entryDate}</div><div className="text-xs text-gray-500 mt-0.5">{s.code}</div></td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center">
                                            <span className="font-medium text-gray-900">{s.name}</span>
                                            {s.isGroupSupplier && (
                                                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-700 border border-purple-200 whitespace-nowrap">
                                                    集团供应商
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                            <span className="text-xs text-gray-500">{s.category}</span>
                                            {s.businessSegments && s.businessSegments.map(segId => {
                                                const seg = BUSINESS_SEGMENTS.find(b => b.id === segId);
                                                return seg ? <span key={segId} className={`text-[10px] px-1.5 py-0.5 rounded border ${seg.color}`}>{seg.label}</span> : null;
                                            })}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4"><div className="text-gray-900">{s.contact}</div><div className="text-xs text-gray-500 font-mono">{s.phone}</div></td>
                                <td className="px-6 py-4"><StatusBadge status={s.status}/></td>
                                <td className="px-6 py-4">
                                    <ChecklistCell supplier={s} />
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button onClick={() => handleDownloadProfile(s)} disabled={isDownloading} className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded" title="下载"><Download className="w-4 h-4"/></button>
                                        <button onClick={() => openEditModal(s)} className={`p-1.5 rounded ${!canEdit ? 'text-gray-400 hover:text-gray-600' : 'text-blue-600 hover:bg-blue-50'}`} title={!canEdit ? "查看" : "编辑"}><Edit2 className="w-4 h-4"/></button>
                                        {canEdit && <button onClick={() => handleDeleteSupplier(s.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded" title="删除"><Trash2Icon className="w-4 h-4"/></button>}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  );
};