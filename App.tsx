import React, { useState, useEffect, useRef } from 'react';
import JSZip from 'jszip';
import { 
  Building2, LayoutDashboard, List, Star, Settings, LogOut, Cloud, Key,
  Loader, Plus, FileText, Shield
} from 'lucide-react';
import { supabase, BUCKET_NAME } from './services/supabase';
import { Supplier, AppUser, ScoringDetail } from './types';
import { BUSINESS_SEGMENTS, SCORING_CRITERIA } from './constants';
import { getScoreLevel } from './components/UiComponents';

// Views
import { LoginView } from './components/LoginView'; 
import { DashboardView } from './components/DashboardView';
import { SupplierListView } from './components/SupplierListView';
import { SupplierModal } from './components/SupplierModal';

// Inline simple components for less file clutter or move to separate files
import { UserManagementView } from './components/UserManagementView';
import { ScoringView } from './components/ScoringView';
import { UserModal } from './components/UserModal';
import { PasswordModal } from './components/PasswordModal';
import { SystemManagementView, SystemLog } from './components/SystemManagementView';

function App() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]); 
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Auth & User State
  const [user, setUser] = useState<AppUser | null>(null); 
  const [users, setUsers] = useState<AppUser[]>([]);
  
  // Login State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Modals & UI State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [currentUserInModal, setCurrentUserInModal] = useState<AppUser | null>(null);

  const [currentView, setCurrentView] = useState('dashboard');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isScoringModalOpen, setIsScoringModalOpen] = useState(false);
  const [currentSupplier, setCurrentSupplier] = useState<Supplier | null>(null);
  
  const [notification, setNotification] = useState<{message: string, type: 'success'|'error'} | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  // Filters for List View (Lifted State)
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string[]>([]);
  const [filterGroup, setFilterGroup] = useState('all'); // 'all', 'yes', 'no'

  // Scoring Year State
  const [scoringYear, setScoringYear] = useState(new Date().getFullYear());
  const [scoreForm, setScoreForm] = useState<ScoringDetail>({});

  // System Logs
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>(() => {
    try {
        const saved = localStorage.getItem('system_logs');
        return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const logSystemAction = (type: 'login' | 'operation', action: string, detail: string = '', overrideUser?: string) => {
    const newLog: SystemLog = {
        id: Date.now().toString() + Math.random().toString().slice(2),
        type,
        action,
        user: overrideUser || (user?.username || loginUsername || 'Unknown'),
        detail,
        time: new Date().toLocaleString()
    };
    const updatedLogs = [newLog, ...systemLogs].slice(0, 1000); // Keep last 1000 logs
    setSystemLogs(updatedLogs);
    localStorage.setItem('system_logs', JSON.stringify(updatedLogs));
  };

  // --- Auth Helpers ---
  const isViewer = user?.role === 'viewer';
  const canEdit = ['admin', 'operator'].includes(user?.role || '');
  const isAdmin = user?.role === 'admin';
  const isReadOnly = !canEdit;

  // --- Data Fetching ---
  const fetchSuppliers = async () => {
    setIsLoading(true);
    try {
        const { data, error } = await supabase
            .from('suppliers')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const formattedData: Supplier[] = (data || []).map((item: any) => ({
            id: item.id,
            code: item.code,
            name: item.name,
            entryDate: item.entry_date, 
            address: item.address,
            capital: item.capital,
            nature: item.nature,
            contact: item.contact,
            contactTitle: item.contact_title,
            phone: item.phone,
            email: item.email,
            businessScope: item.business_scope,
            mainService: item.main_service,
            category: item.category,
            status: item.status,
            contractStart: item.contract_start || '',
            contractEnd: item.contract_end || '',
            rating: item.rating,
            documents: item.documents || [],
            isGroupSupplier: item.is_group_supplier || false,
            exitDate: item.exit_date,
            exitReason: item.exit_reason,
            scoringHistory: item.scoring_history || [],
            businessSegments: item.business_segments || []
        }));
        setSuppliers(formattedData);
    } catch (err: unknown) {
        console.error("加载失败:", err);
        showNotification('云端数据加载失败: ' + (err instanceof Error ? err.message : String(err)), 'error');
    } finally {
        setIsLoading(false);
    }
  };

  const fetchUsers = async () => {
      const { data, error } = await supabase.from('app_users').select('*').order('created_at', { ascending: true });
      if (!error && data) setUsers(data as AppUser[]);
  };

  useEffect(() => { if (user) fetchSuppliers(); }, [user]); 

  // --- Actions ---
  const showNotification = (message: string, type: 'success'|'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setLoginError('');
      try {
          const { data, error } = await supabase
            .from('app_users')
            .select('*')
            .eq('username', loginUsername)
            .eq('password', loginPassword)
            .single();
          
          if (error) throw error;

          if (data) {
              const userData = data as AppUser;
              setUser(userData);
              logSystemAction('login', '用户登录', '登录成功', userData.username);
              if (userData.role === 'admin') fetchUsers();
              fetchSuppliers();
          } else {
              setLoginError('账号或密码错误');
          }
      } catch (err: unknown) {
          setLoginError('登录失败: ' + (err instanceof Error ? err.message : String(err)));
      } finally {
          setIsLoading(false);
      }
  };

  const handleLogout = () => {
      logSystemAction('login', '用户登出', '退出系统');
      setUser(null);
      setLoginUsername('');
      setLoginPassword('');
      setCurrentView('dashboard');
  };

  // --- Supplier CRUD ---
  const openEditModal = (supplier: Supplier | null = null) => {
    const today = new Date().toISOString().split('T')[0];
    const randomCode = 'SUP-' + new Date().getFullYear() + '-' + Math.floor(100 + Math.random() * 900);
    
    if (supplier) {
        setCurrentSupplier(supplier);
    } else {
        setCurrentSupplier({
          id: 'new', 
          code: randomCode, entryDate: today, name: '', address: '', capital: '', nature: '有限责任公司',
          contact: '', contactTitle: '', phone: '', email: '', businessScope: '', mainService: '', category: '',
          status: 'pending', contractStart: today, contractEnd: '', rating: 0, documents: [],
          isGroupSupplier: false,
          exitDate: '', exitReason: '', scoringHistory: [],
          businessSegments: []
        });
    }
    setIsEditModalOpen(true);
  };

  const handleSaveSupplier = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canEdit || !currentSupplier) return;

    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    
    // Check if contract dates are disabled (No Contract)
    // If disabled, they won't appear in formData, so we default to null
    const contractStart = formData.get('contractStart') ? formData.get('contractStart') : null;
    const contractEnd = formData.get('contractEnd') ? formData.get('contractEnd') : null;

    const dbPayload = {
        code: currentSupplier.code,
        name: formData.get('name'),
        is_group_supplier: formData.get('isGroupSupplier') === 'on',
        entry_date: formData.get('entryDate'),
        address: formData.get('address'),
        capital: formData.get('capital'),
        nature: formData.get('nature'),
        contact: formData.get('contact'),
        contact_title: formData.get('contactTitle'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        business_scope: formData.get('businessScope'),
        main_service: formData.get('mainService'),
        category: formData.get('category'),
        status: formData.get('status'),
        contract_start: contractStart,
        contract_end: contractEnd,
        documents: currentSupplier.documents,
        exit_date: formData.get('exitDate') || null,
        exit_reason: formData.get('exitReason') || null,
        scoring_history: currentSupplier.scoringHistory,
        business_segments: currentSupplier.businessSegments
    };

    try {
        let error;
        if (currentSupplier.id === 'new') {
            const res = await supabase.from('suppliers').insert([dbPayload]);
            error = res.error;
            logSystemAction('operation', '新增供应商', `名称: ${dbPayload.name}`);
        } else {
            const res = await supabase.from('suppliers').update(dbPayload).eq('id', currentSupplier.id);
            error = res.error;
            logSystemAction('operation', '更新供应商', `ID: ${currentSupplier.code}, 名称: ${dbPayload.name}`);
        }

        if (error) throw error;

        showNotification('云端保存成功！');
        setIsEditModalOpen(false);
        fetchSuppliers(); 
    } catch (err: unknown) {
        console.error(err);
        showNotification('保存失败: ' + (err instanceof Error ? err.message : String(err)), 'error');
    } finally {
        setIsSaving(false);
    }
  };

  const handleDeleteSupplier = async (id: string | number) => {
    if (!canEdit) return;
    if (window.confirm('警告：此操作将从云端彻底删除该供应商，不可恢复！确定吗？')) {
        setIsLoading(true);
        try {
            const { error } = await supabase.from('suppliers').delete().eq('id', id);
            if (error) throw error;
            setSuppliers(prev => prev.filter(s => s.id !== id));
            logSystemAction('operation', '删除供应商', `ID: ${id}`);
            showNotification('已从云端删除');
        } catch (err: unknown) {
            console.error(err);
            showNotification('删除失败: ' + (err instanceof Error ? err.message : String(err)), 'error');
        } finally {
            setIsLoading(false);
        }
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, docCategory: string, single: boolean) => {
    if (!canEdit || !currentSupplier || !e.target.files?.length) return;
    const file = e.target.files[0];
    
    if (file.size > 50 * 1024 * 1024) { alert("文件不能超过 50MB"); e.target.value = ''; return; }
    if (single && currentSupplier.documents.some(d => d.docCategory === docCategory)) { 
        if(!window.confirm('覆盖已有文件？')) { e.target.value=''; return; } 
    }

    setIsSaving(true); 
    try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `public/${fileName}`;

        const { error } = await supabase.storage.from(BUCKET_NAME).upload(filePath, file);
        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);

        const newDoc = {
            id: Date.now(),
            name: file.name,
            size: (file.size/1024/1024).toFixed(2)+' MB',
            type: fileExt || 'unknown',
            docCategory,
            date: new Date().toISOString().split('T')[0],
            url: publicUrl, 
            path: filePath 
        };

        let updatedDocs = currentSupplier.documents || [];
        if (single) updatedDocs = updatedDocs.filter(d => d.docCategory !== docCategory);
        
        setCurrentSupplier(prev => prev ? ({ ...prev, documents: [...updatedDocs, newDoc] }) : null);
        logSystemAction('operation', '上传文件', `文件: ${file.name}, 大小: ${newDoc.size}`);
        showNotification('文件已上传到云存储');
    } catch (err: unknown) {
        console.error("上传失败", err);
        showNotification('上传失败: ' + (err instanceof Error ? err.message : String(err)), 'error');
    } finally {
        setIsSaving(false);
        e.target.value = '';
    }
  };

  const handleDeleteDoc = async (docId: number, path: string) => {
    if (!canEdit) return;
    if(window.confirm(`确定移除文件吗？`)) {
       if (path) {
           supabase.storage.from(BUCKET_NAME).remove([path]).then(({ error }) => {
               if(error) console.error("云端删除失败", error);
           });
       }
       setCurrentSupplier(prev => {
         if (!prev) return null;
         const doc = prev.documents.find(d => d.id === docId);
         if (doc) logSystemAction('operation', '删除文件', `文件: ${doc.name}`);
         return ({ ...prev, documents: prev.documents.filter(d => d.id !== docId) });
       });
    }
  };

  const toggleSegment = (segmentId: string) => {
      if (!canEdit) return;
      setCurrentSupplier(prev => {
          if (!prev) return null;
          const current = prev.businessSegments || [];
          if (current.includes(segmentId)) {
              return { ...prev, businessSegments: current.filter(id => id !== segmentId) };
          } else {
              return { ...prev, businessSegments: [...current, segmentId] };
          }
      });
  };

  // --- Export Logic ---
  const handleExportList = () => {
    const headers = ['入库时间', '供应商编码', '供应商名称', '集团供应商', '涉及板块', '经营地址', '注册资金', '公司性质', '联系人', '职务', '电话', '邮箱', '经营范围', '服务内容', '文件概况', '类别', '状态', '退出日期', '退出理由'];
    
    const csvContent = [
     headers.join(','),
     ...suppliers.map(s => {
       const safe = (t: string) => `"${(t || '').replace(/"/g, '""')}"`;
       const docSummary = `${s.documents.length}个文件`;
       const segmentsStr = (s.businessSegments || []).map(sid => BUSINESS_SEGMENTS.find(b=>b.id===sid)?.label).filter(l=>l).join('; ');
       return [
         safe(s.entryDate), safe(s.code), safe(s.name), safe(s.isGroupSupplier ? '是' : '否'), safe(segmentsStr), safe(s.address), safe(s.capital), safe(s.nature),
         safe(s.contact), safe(s.contactTitle), safe(s.phone), safe(s.email), safe(s.businessScope), safe(s.mainService),
         safe(docSummary), safe(s.category), safe(s.status),
         safe(s.exitDate), safe(s.exitReason)
       ].join(',');
     })
   ].join('\n');
   const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
   const url = URL.createObjectURL(blob);
   const link = document.createElement('a');
   link.href = url;
   link.download = `供应商名录_${new Date().toISOString().split('T')[0]}.csv`;
   document.body.appendChild(link);
   link.click();
   document.body.removeChild(link);
  };

  const handleDownloadProfile = async (supplier: Supplier) => {
    setIsDownloading(true);
    showNotification("正在打包档案...", "success");
    try {
      const zip = new JSZip();
      const folderName = `${supplier.name}_档案_${supplier.code}`;
      const rootFolder = zip.folder(folderName);
      const segmentsStr = (supplier.businessSegments || []).map(sid => BUSINESS_SEGMENTS.find(b=>b.id===sid)?.label).join(', ');
      
      const content = `
========================================
       供应商档案信息表
========================================
供应商名称: ${supplier.name}
供应商编码: ${supplier.code}
是否集团内部供应商: ${supplier.isGroupSupplier ? '是' : '否'}
涉及业务板块: ${segmentsStr || '无'}
当前状态: ${supplier.status}
...
退出日期: ${supplier.exitDate || '无'}
退出理由: ${supplier.exitReason || '无'}
`.trim();
      rootFolder?.file("供应商基本信息.txt", content);

      if (supplier.documents.length > 0 && rootFolder) {
        const docFolder = rootFolder.folder("附件资料");
        await Promise.all(supplier.documents.map(async (doc) => {
            try {
                if (doc.url) {
                    const response = await fetch(doc.url);
                    if (!response.ok) throw new Error('Download failed');
                    const blob = await response.blob();
                    docFolder?.file(doc.name, blob);
                } else {
                    docFolder?.file(doc.name + ".txt", "文件链接丢失");
                }
            } catch (e: unknown) {
                 docFolder?.file(doc.name + "_error.txt", (e instanceof Error ? e.message : String(e)));
            }
        }));
      }
      const contentBlob = await zip.generateAsync({ type: "blob" });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(contentBlob);
      link.download = `${folderName}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotification("下载成功！");
    } catch (e) { console.error(e); showNotification("打包失败", "error"); }
    finally { setIsDownloading(false); }
  };

  // --- Scoring Logic ---
  const openScoringModal = (supplier: Supplier) => {
      setCurrentSupplier(supplier);
      // Init scoring form with existing data or defaults
      const record = supplier.scoringHistory?.find(h => h.year == scoringYear);
      if (record && record.details) {
          setScoreForm(record.details);
      } else {
          setScoreForm(SCORING_CRITERIA.reduce((acc, curr) => ({...acc, [curr.id]: curr.max}), {}));
      }
      setIsScoringModalOpen(true);
  };

  const handleScoreChange = (id: string, value: string) => {
      if (!canEdit) return; 
      const max = SCORING_CRITERIA.find(c => c.id === id)?.max || 0;
      let numVal = Number(value);
      if (numVal < 0) numVal = 0;
      if (numVal > max) numVal = max;
      setScoreForm(prev => ({...prev, [id]: numVal}));
  };

  const handleSaveScore = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!canEdit || !currentSupplier) return; 

      setIsSaving(true);
      const formData = new FormData(e.currentTarget);
      
      const currentTotalScore = Object.values(scoreForm).reduce((a: number, b) => a + (Number(b)||0), 0);
      const comment = formData.get('comment') as string;
      const year = scoringYear;

      let newHistory = currentSupplier.scoringHistory ? [...currentSupplier.scoringHistory] : [];
      const existingIndex = newHistory.findIndex(h => h.year == year);
      
      const record = {
          year: year,
          score: currentTotalScore,
          details: scoreForm,
          comment: comment,
          date: new Date().toISOString().split('T')[0]
      };

      if (existingIndex > -1) {
          newHistory[existingIndex] = record;
      } else {
          newHistory.push(record);
      }

      try {
          const { error } = await supabase
            .from('suppliers')
            .update({ 
                rating: currentTotalScore, 
                scoring_history: newHistory 
            })
            .eq('id', currentSupplier.id);

          if (error) throw error;
          
          logSystemAction('operation', '提交评分', `供应商ID: ${currentSupplier.code}, 分数: ${currentTotalScore}`);
          showNotification('评分保存成功！');
          setIsScoringModalOpen(false);
          fetchSuppliers();
      } catch (err: unknown) {
          showNotification('评分保存失败: ' + (err instanceof Error ? err.message : String(err)), 'error');
      } finally {
          setIsSaving(false);
      }
  };

  const handleExportScoring = () => {
    const scorableSuppliers = suppliers.filter(s => {
        const yearStr = scoringYear.toString();
        if (s.entryDate && s.entryDate.substring(0, 4) > yearStr) return false;
        if (s.status === 'active') return true;
        if (s.exitDate && s.exitDate.startsWith(yearStr)) return true;
        return false;
    });

    const criteriaHeaders = SCORING_CRITERIA.map(c => `${c.label}(${c.max}分)`);
    const headers = ['供应商名称', '类别', '状态', '涉及板块', '退出日期', '年度总分', '评级', ...criteriaHeaders, '评价备注'];
    
    const csvRows = [headers.join(',')];

    scorableSuppliers.forEach(s => {
        const record = s.scoringHistory?.find(h => h.year == scoringYear);
        const details = record?.details || {};
        const score = record?.score;
        const level = getScoreLevel(score).label;
        const detailScores = SCORING_CRITERIA.map(c => details[c.id] || 0);
        const segmentsStr = (s.businessSegments || []).map(sid => BUSINESS_SEGMENTS.find(b=>b.id===sid)?.label).join(';');
        
        const safe = (str: string | number | undefined) => `"${(str || '').toString().replace(/"/g, '""')}"`;

        const row = [
            safe(s.name),
            safe(s.category),
            s.status === 'active' ? '合作中' : '已退出',
            safe(segmentsStr),
            safe(s.exitDate),
            score !== undefined ? score : '未评分',
            safe(level),
            ...detailScores,
            safe(record?.comment)
        ];
        csvRows.push(row.join(','));
    });

    const blob = new Blob(['\ufeff' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `供应商年度考评表_${scoringYear}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Render ---

  if (!user) {
      return (
        <LoginView 
          loginUsername={loginUsername} setLoginUsername={setLoginUsername}
          loginPassword={loginPassword} setLoginPassword={setLoginPassword}
          handleLogin={handleLogin} isLoading={isLoading} loginError={loginError}
        />
      );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans text-gray-900">
      
      {(isLoading || isSaving) && (
          <div className="loading-overlay">
              <div className="bg-white p-4 rounded-lg shadow-xl flex items-center gap-3">
                  <Loader className="w-6 h-6 text-blue-600 animate-spin"/>
                  <span className="text-sm font-medium text-gray-700">{isSaving ? '正在保存到云端...' : '正在同步云端数据...'}</span>
              </div>
          </div>
      )}

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 h-full hidden md:flex flex-col flex-none">
         <div className="h-16 flex items-center px-6 border-b border-gray-100 flex-none">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-800 tracking-tight">供应商管理</span>
         </div>
         <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            <div className="space-y-1">
                <button onClick={() => setCurrentView('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${currentView === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><LayoutDashboard className="w-5 h-5"/>工作台</button>
                <button onClick={() => setCurrentView('list')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${currentView === 'list' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><List className="w-5 h-5"/>供应商名录</button>
                <button onClick={() => setCurrentView('scoring')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${currentView === 'scoring' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><Star className="w-5 h-5"/>供应商评分</button>
            </div>
            
            {isAdmin && (
                <div className="mt-2 pt-2 border-t border-gray-100 space-y-1">
                    <button onClick={() => setCurrentView('users')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${currentView === 'users' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><Settings className="w-5 h-5"/>人员管理</button>
                    <button onClick={() => setCurrentView('system')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${currentView === 'system' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><Shield className="w-5 h-5"/>系统管理</button>
                </div>
            )}
         </nav>
         <div className="p-4 border-t border-gray-100 flex-none">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-700">{user.username.charAt(0).toUpperCase()}</div>
                <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium text-gray-700 truncate">{user.name || user.username}</p>
                    <p className="text-xs text-gray-400 truncate">{isAdmin ? '管理员' : (user.role === 'operator' ? '操作员' : '访客')}</p>
                </div>
                <button onClick={handleLogout} className="text-gray-400 hover:text-red-500" title="退出登录"><LogOut className="w-4 h-4"/></button>
            </div>
            <div className="flex justify-between items-center px-1">
                <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Cloud className="w-3 h-3"/> <span>云端已连接</span>
                </div>
                <button onClick={() => setIsPassModalOpen(true)} className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1"><Key className="w-3 h-3"/> 修改密码</button>
            </div>
         </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
          {notification && <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg text-white text-sm animate-fade-in ${notification.type === 'error' ? 'bg-red-500' : 'bg-blue-600'}`}>{notification.message}</div>}

          <header className="bg-white border-b border-gray-200 h-16 px-6 flex items-center justify-between flex-none sticky top-0 z-10">
             <h2 className="text-xl font-bold text-gray-800">
                 {currentView === 'dashboard' ? '工作台概览' : currentView === 'list' ? '供应商名录' : currentView === 'users' ? '系统人员配置' : currentView === 'system' ? '系统后台监控' : '供应商评分'}
             </h2>
             <div className="flex items-center gap-3">
                 {!isReadOnly && currentView === 'list' && <button onClick={() => openEditModal()} className="md:hidden p-2 bg-blue-600 text-white rounded-md"><Plus className="w-5 h-5"/></button>}
                 {currentView === 'list' && <button onClick={handleExportList} className="hidden md:flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50"><FileText className="w-4 h-4"/> 导出表格</button>}
                 {currentView === 'list' && !isReadOnly && <button onClick={() => openEditModal()} className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"><Plus className="w-4 h-4"/> 新增</button>}
             </div>
          </header>

          <main className="flex-1 overflow-hidden p-6 relative">
              <div className="h-full flex flex-col">
                  {currentView === 'dashboard' && (
                    <DashboardView 
                        suppliers={suppliers} 
                        setCurrentView={setCurrentView} 
                        openEditModal={openEditModal} 
                        canEdit={canEdit}
                        setSearchTerm={setSearchTerm}
                        setFilterStatus={setFilterStatus}
                        setFilterGroup={setFilterGroup}
                    />
                  )}
                  {currentView === 'scoring' && (
                      <ScoringView 
                        suppliers={suppliers}
                        isScoringModalOpen={isScoringModalOpen}
                        setIsScoringModalOpen={setIsScoringModalOpen}
                        currentSupplier={currentSupplier}
                        scoringYear={scoringYear}
                        setScoringYear={setScoringYear}
                        scoreForm={scoreForm}
                        handleSaveScore={handleSaveScore}
                        handleScoreChange={handleScoreChange}
                        isReadOnly={isReadOnly}
                        openScoringModal={openScoringModal}
                        handleExportScoring={handleExportScoring}
                        setScoreForm={setScoreForm}
                      />
                  )}
                  {currentView === 'users' && (
                      <UserManagementView 
                        users={users}
                        currentUser={user}
                        setIsUserModalOpen={setIsUserModalOpen}
                        setCurrentUserInModal={setCurrentUserInModal}
                        fetchUsers={fetchUsers}
                        showNotification={showNotification}
                  />
                  )}
                  {currentView === 'list' && (
                      <SupplierListView 
                        suppliers={suppliers}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        filterStatus={filterStatus}
                        setFilterStatus={setFilterStatus}
                        filterGroup={filterGroup}
                        setFilterGroup={setFilterGroup}
                        openEditModal={openEditModal}
                        handleDownloadProfile={handleDownloadProfile}
                        handleDeleteSupplier={handleDeleteSupplier}
                        canEdit={canEdit}
                        isDownloading={isDownloading}
                        handleExportList={handleExportList}
                      />
                  )}
                  {currentView === 'system' && isAdmin && (
                      <SystemManagementView 
                        suppliers={suppliers}
                        logs={systemLogs}
                        clearLogs={() => { setSystemLogs([]); localStorage.removeItem('system_logs'); }}
                      />
                  )}
              </div>
          </main>
      </div>

      {currentSupplier && (
          <SupplierModal 
            supplier={currentSupplier}
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            onSave={handleSaveSupplier}
            onUpload={handleUpload}
            onDeleteDoc={handleDeleteDoc}
            canEdit={canEdit}
            onChangeSegment={toggleSegment}
            setSupplier={setCurrentSupplier}
          />
      )}
      
      {isUserModalOpen && currentUserInModal && (
          <UserModal 
             isOpen={isUserModalOpen}
             onClose={() => setIsUserModalOpen(false)}
             userInModal={currentUserInModal}
             fetchUsers={fetchUsers}
             showNotification={showNotification}
          />
      )}

      {isPassModalOpen && user && (
          <PasswordModal 
             isOpen={isPassModalOpen}
             onClose={() => setIsPassModalOpen(false)}
             currentUser={user}
             setUser={setUser}
             showNotification={showNotification}
          />
      )}
    </div>
  );
}

export default App;