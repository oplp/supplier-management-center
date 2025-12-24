import React, { useState, useEffect } from 'react';
import { Briefcase, Users, FileCode, FileText, Save, Check, X as XIcon } from 'lucide-react';
import { Supplier } from '../types';
import { BUSINESS_SEGMENTS, DOC_CATEGORIES } from '../constants';

interface SupplierModalProps {
  supplier: Supplier;
  isOpen: boolean;
  onClose: () => void;
  onSave: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>, category: string, single: boolean) => Promise<void>;
  onDeleteDoc: (docId: number, path: string) => Promise<void>;
  canEdit: boolean;
  onChangeSegment: (id: string) => void;
  setSupplier: React.Dispatch<React.SetStateAction<Supplier | null>>;
}

export const SupplierModal: React.FC<SupplierModalProps> = ({
  supplier,
  isOpen,
  onClose,
  onSave,
  onUpload,
  onDeleteDoc,
  canEdit,
  onChangeSegment
}) => {
  const [noContract, setNoContract] = useState(false);

  useEffect(() => {
    if (supplier) {
        // If start/end date are empty, assume no contract
        setNoContract(!supplier.contractEnd && !supplier.contractStart);
    }
  }, [supplier]);

  if (!isOpen || !supplier) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="text-lg font-bold text-gray-800">
            {supplier.id === 'new' ? '新增供应商' : (!canEdit ? '查看供应商详情' : '编辑供应商')}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200">
            <XIcon className="w-5 h-5"/>
          </button>
        </div>
        <form onSubmit={onSave} className="flex-1 overflow-hidden flex flex-col">
          <div className="overflow-y-auto p-6 bg-gray-50/50 flex-1 space-y-4">
            {/* Basic Info */}
            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
              <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2">
                <Briefcase className="w-4 h-4 text-blue-600"/> 基本信息
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">供应商编码</label>
                  <input required name="code" defaultValue={supplier.code} className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50" readOnly />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">供应商名称</label>
                    <input required disabled={!canEdit} name="name" defaultValue={supplier.name} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100" />
                    
                    <div className="mt-3">
                        <label className="block text-xs font-medium text-gray-500 mb-2">涉及业务板块 (可多选)</label>
                        <div className="flex flex-wrap gap-2">
                            {BUSINESS_SEGMENTS.map(seg => {
                                const isSelected = supplier.businessSegments?.includes(seg.id);
                                const baseClasses = "inline-flex items-center px-3 py-1.5 rounded-full text-xs cursor-pointer border transition-colors";
                                const unselectedClasses = "bg-white border-gray-200 text-gray-600 hover:bg-gray-50";
                                const selectedClasses = `${seg.activeColor} border-transparent`; 
                                const disabledClass = !canEdit ? 'opacity-60 cursor-not-allowed' : '';
                                
                                return (
                                    <label key={seg.id} className={`${baseClasses} ${isSelected ? selectedClasses : unselectedClasses} ${disabledClass}`}>
                                        <input 
                                            type="checkbox" 
                                            className="hidden" 
                                            checked={isSelected}
                                            disabled={!canEdit}
                                            onChange={() => onChangeSegment(seg.id)}
                                        />
                                        {isSelected && <Check className="w-3 h-3 mr-1" />}
                                        {seg.label}
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                    <div className="mt-3 flex items-center">
                        <input 
                            type="checkbox" 
                            name="isGroupSupplier" 
                            id="isGroupSupplier" 
                            disabled={!canEdit}
                            defaultChecked={supplier.isGroupSupplier}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:bg-gray-100"
                        />
                        <label htmlFor="isGroupSupplier" className="ml-2 block text-sm text-gray-900 font-medium">
                            是否为集团内部供应商
                        </label>
                    </div>
                </div>
                <div><label className="block text-xs font-medium text-gray-500 mb-1">公司性质</label><select disabled={!canEdit} name="nature" defaultValue={supplier.nature} className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-white disabled:bg-gray-100"><option>有限责任公司</option><option>股份有限公司</option><option>个人独资企业</option><option>合伙企业</option><option>外商投资企业</option><option>国有企业</option></select></div>
                <div><label className="block text-xs font-medium text-gray-500 mb-1">注册资金</label><input disabled={!canEdit} name="capital" defaultValue={supplier.capital} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100" /></div>
                <div><label className="block text-xs font-medium text-gray-500 mb-1">供应类别</label><input disabled={!canEdit} required name="category" defaultValue={supplier.category} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100" /></div>
                <div><label className="block text-xs font-medium text-gray-500 mb-1">当前状态</label><select disabled={!canEdit} name="status" defaultValue={supplier.status} className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-white disabled:bg-gray-100"><option value="active">合作中</option><option value="pending">审核中</option><option value="expired">已过期</option><option value="blacklisted">已拉黑</option></select></div>
                <div><label className="block text-xs font-medium text-gray-500 mb-1">入库时间</label><input disabled={!canEdit} type="date" name="entryDate" defaultValue={supplier.entryDate} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100" /></div>
              </div>
            </div>

            {/* Contact & Business Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                  <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2"><Users className="w-4 h-4 text-green-600"/> 联系人</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-medium text-gray-500 mb-1">姓名</label><input disabled={!canEdit} required name="contact" defaultValue={supplier.contact} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100"/></div>
                    <div><label className="block text-xs font-medium text-gray-500 mb-1">职务</label><input disabled={!canEdit} name="contactTitle" defaultValue={supplier.contactTitle} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100"/></div>
                    <div className="col-span-2"><label className="block text-xs font-medium text-gray-500 mb-1">电话</label><input disabled={!canEdit} required name="phone" defaultValue={supplier.phone} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100"/></div>
                    <div className="col-span-2"><label className="block text-xs font-medium text-gray-500 mb-1">邮箱</label><input disabled={!canEdit} name="email" defaultValue={supplier.email} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100"/></div>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                  <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2"><FileCode className="w-4 h-4 text-orange-600"/> 业务详情</h4>
                  <div className="space-y-3">
                      <div><label className="block text-xs font-medium text-gray-500 mb-1">经营地址</label><input disabled={!canEdit} name="address" defaultValue={supplier.address} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100"/></div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2 flex items-center mb-1">
                           <input 
                             type="checkbox" 
                             id="noContract" 
                             checked={noContract} 
                             onChange={(e) => setNoContract(e.target.checked)}
                             disabled={!canEdit}
                             className="w-3.5 h-3.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                           />
                           <label htmlFor="noContract" className="ml-1.5 text-xs text-gray-600 font-medium">暂无合同 (未签订)</label>
                        </div>
                        <div>
                            <label className={`block text-xs font-medium mb-1 ${noContract ? 'text-gray-300' : 'text-gray-500'}`}>合同开始</label>
                            <input disabled={!canEdit || noContract} type="date" required={!noContract} name="contractStart" defaultValue={supplier.contractStart} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100 disabled:text-gray-400"/>
                        </div>
                        <div>
                            <label className={`block text-xs font-medium mb-1 ${noContract ? 'text-gray-300' : 'text-gray-500'}`}>合同结束</label>
                            <input disabled={!canEdit || noContract} type="date" required={!noContract} name="contractEnd" defaultValue={supplier.contractEnd} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100 disabled:text-gray-400"/>
                        </div>
                      </div>
                      <div><label className="block text-xs font-medium text-gray-500 mb-1">经营范围</label><textarea disabled={!canEdit} name="businessScope" defaultValue={supplier.businessScope} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100"/><input type="hidden" name="mainService" value={supplier.mainService}/></div>
                      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                          <div><label className="block text-xs font-medium text-red-500 mb-1">退出日期 (选填)</label><input disabled={!canEdit} type="date" name="exitDate" defaultValue={supplier.exitDate} className="w-full px-3 py-2 border border-red-200 rounded text-sm bg-red-50 disabled:bg-gray-100"/></div>
                          <div><label className="block text-xs font-medium text-red-500 mb-1">退出理由 (选填)</label><input disabled={!canEdit} name="exitReason" defaultValue={supplier.exitReason} className="w-full px-3 py-2 border border-red-200 rounded text-sm bg-red-50 disabled:bg-gray-100"/></div>
                      </div>
                  </div>
                </div>
            </div>

            {/* Document Upload */}
            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
              <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2"><FileText className="w-4 h-4 text-purple-600"/> 附件管理 (同步云端, 建议 &lt; 2MB)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {DOC_CATEGORIES.map(section => (
                    <div key={section.id} className="flex flex-col">
                        <div className="flex justify-between mb-2">
                          <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                            {section.icon} {section.label} {section.subLabel && <span className="text-gray-400 font-normal">{section.subLabel}</span>} {section.required && <span className="text-red-500 text-[10px] bg-red-50 px-1 rounded border border-red-100">必填</span>}
                          </label>
                          <div className="relative">
                            {canEdit && <>
                              <input type="file" id={`upload-${section.id}`} className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => onUpload(e, section.id, section.single)} />
                              <label htmlFor={`upload-${section.id}`} className="cursor-pointer text-xs text-blue-600 hover:underline">上传</label>
                            </>}
                          </div>
                        </div>
                        <div className="flex-1 bg-gray-50 border border-gray-200 border-dashed rounded-md p-2 min-h-[60px]">
                            {supplier.documents.filter(d => d.docCategory === section.id).map(doc => {
                                const isImage = ['jpg','jpeg','png','gif','webp'].includes(doc.type.toLowerCase());
                                return (
                                <div key={doc.id} className="relative group flex justify-between bg-white p-2 rounded border border-gray-200 mb-2 shadow-sm items-center hover:border-blue-300 transition-colors">
                                  <a href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 overflow-hidden flex-1 cursor-pointer pr-2">
                                    <div className="w-5 h-5 bg-gray-100 rounded flex items-center justify-center text-[9px] font-bold uppercase text-gray-500 flex-none">{doc.type}</div>
                                    <div className="flex items-center justify-between flex-1 overflow-hidden gap-2">
                                        <span className="text-xs truncate text-blue-600 hover:underline" title={doc.name}>{doc.name}</span>
                                        <span className="text-[10px] text-gray-400 whitespace-nowrap flex-none">{doc.size}</span>
                                    </div>
                                  </a>
                                  
                                  {/* Thumbnail Preview on Hover */}
                                  {isImage && (
                                      <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-50 p-1 bg-white border border-gray-200 shadow-lg rounded">
                                          <img src={doc.url} alt="preview" className="max-w-[150px] max-h-[150px] object-cover rounded" />
                                      </div>
                                  )}

                                  {canEdit && <button type="button" onClick={() => onDeleteDoc(doc.id, doc.path)} className="text-gray-400 hover:text-red-500 ml-2 flex-none"><XIcon className="w-3 h-3"/></button>}
                                </div>
                            )})}
                            {supplier.documents.filter(d => d.docCategory === section.id).length === 0 && <div className="h-full flex items-center justify-center text-xs text-gray-400">暂无</div>}
                        </div>
                    </div>
                ))}
              </div>
            </div>
          </div>
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-white text-sm">{!canEdit ? '关闭' : '取消'}</button>
            {canEdit && <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm flex items-center gap-2"><Save className="w-4 h-4"/> 保存信息</button>}
          </div>
        </form>
      </div>
    </div>
  );
};