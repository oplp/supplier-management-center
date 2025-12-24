import React from 'react';
import { ArrowLeft, Star, FileText, Check } from 'lucide-react';
import { Supplier, ScoringDetail } from '../types';
import { SCORING_CRITERIA } from '../constants';
import { getScoreLevel } from './UiComponents';

interface ScoringViewProps {
  suppliers: Supplier[];
  isScoringModalOpen: boolean;
  setIsScoringModalOpen: (val: boolean) => void;
  currentSupplier: Supplier | null;
  scoringYear: number;
  setScoringYear: React.Dispatch<React.SetStateAction<number>>;
  scoreForm: ScoringDetail;
  handleSaveScore: (e: React.FormEvent<HTMLFormElement>) => void;
  handleScoreChange: (id: string, val: string) => void;
  isReadOnly: boolean;
  openScoringModal: (s: Supplier) => void;
  handleExportScoring: () => void;
  setScoreForm: React.Dispatch<React.SetStateAction<ScoringDetail>>;
}

export const ScoringView: React.FC<ScoringViewProps> = ({
  suppliers, isScoringModalOpen, setIsScoringModalOpen, currentSupplier,
  scoringYear, setScoringYear, scoreForm, handleSaveScore, handleScoreChange,
  isReadOnly, openScoringModal, handleExportScoring, setScoreForm
}) => {
    // Logic from original to filter suppliers
    const scorableSuppliers = suppliers.filter(s => {
        const yearStr = scoringYear.toString();
        if (s.entryDate && s.entryDate.substring(0, 4) > yearStr) return false;
        if (s.status === 'active') return true;
        if (s.exitDate && s.exitDate.substring(0, 4) === yearStr) return true;
        return false;
    });
    const availableYears = Array.from(new Set([new Date().getFullYear(), new Date().getFullYear()-1])).sort().reverse();

    if (isScoringModalOpen && currentSupplier) {
        const totalScore = Object.values(scoreForm).reduce((a: number, b) => a + (Number(b)||0), 0);
        return (
            <div className="animate-fade-in space-y-6 h-full flex flex-col">
                 <div className="flex items-center gap-2 mb-2 flex-none">
                      <button onClick={() => setIsScoringModalOpen(false)} className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 flex items-center gap-2 transition-colors">
                          <ArrowLeft className="w-4 h-4"/> 返回列表
                      </button>
                      <span className="text-gray-300 h-4 border-l mx-1"></span>
                      <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                          <Star className="w-5 h-5 text-orange-500"/> 
                          {currentSupplier.name} <span className="text-sm font-normal text-gray-500">({scoringYear}年度评分)</span>
                      </h2>
                 </div>

                 <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row overflow-hidden flex-1 min-h-0">
                      {/* Left: Score Panel */}
                      <div className="md:w-64 bg-blue-50/50 p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-gray-100 flex-none overflow-y-auto">
                          <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">当前总分</div>
                          <div className="text-5xl font-extrabold text-blue-700 tracking-tight leading-none mb-2">
                              {totalScore}
                          </div>
                          <div className="text-sm text-blue-400 font-medium">满分 100 分</div>
                          <div className="mt-8 w-full">
                              <div className="text-xs text-gray-500 mb-1 text-center">评级参考</div>
                              <div className="flex justify-between text-[10px] text-gray-400 px-2 mb-1"><span>0</span><span>60</span><span>80</span><span>90</span><span>100</span></div>
                              <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                  <div className="h-full bg-gradient-to-r from-red-400 via-yellow-400 to-green-500" style={{width: `${totalScore}%`}}></div>
                              </div>
                          </div>
                      </div>

                      {/* Right: Form */}
                      <form onSubmit={handleSaveScore} className="flex-1 p-8 overflow-y-auto">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-4">
                              {SCORING_CRITERIA.map(item => (
                                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 group">
                                      <div className="flex-1 pr-4">
                                          <div className="font-bold text-gray-700 text-sm group-hover:text-blue-700 transition-colors">{item.label}</div>
                                          <div className="text-xs text-gray-400 mt-0.5">最高 {item.max} 分</div>
                                      </div>
                                      <div className="flex items-center gap-2">
                                          <input
                                              type="number"
                                              min="0"
                                              max={item.max}
                                              disabled={isReadOnly}
                                              value={scoreForm[item.id] || 0}
                                              onChange={(e) => handleScoreChange(item.id, e.target.value)}
                                              className={`w-16 py-1.5 text-center border border-gray-200 rounded-md font-bold text-gray-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all ${isReadOnly ? 'bg-gray-100 text-gray-500' : 'bg-gray-50 focus:bg-white'}`}
                                          />
                                      </div>
                                  </div>
                              ))}
                          </div>
                          
                          <div className="mt-8 pt-6 border-t border-gray-100">
                              <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-gray-400"/> 评价备注 / 改进建议
                              </label>
                              <textarea 
                                  name="comment" 
                                  rows={3}
                                  disabled={isReadOnly}
                                  defaultValue={currentSupplier.scoringHistory?.find(h => h.year == scoringYear)?.comment || ''}
                                  className={`w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none ${isReadOnly ? 'bg-gray-100 text-gray-500' : 'bg-gray-50 focus:bg-white'}`} 
                                  placeholder={isReadOnly ? "无评价备注" : "请输入具体的评价说明或整改建议..."}
                              ></textarea>
                          </div>

                          <div className="mt-8 flex justify-end gap-3">
                              <button type="button" onClick={() => setIsScoringModalOpen(false)} className="px-5 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors">{isReadOnly ? '返回' : '取消'}</button>
                              {!isReadOnly && (
                                  <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm flex items-center gap-2 shadow-sm font-medium transition-all transform active:scale-95">
                                      <Check className="w-4 h-4"/> 提交评分结果
                                  </button>
                              )}
                          </div>
                      </form>
                 </div>
            </div>
        )
    }

    return (
      <div className="animate-fade-in flex flex-col h-full space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 flex-none">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Star className="w-5 h-5 text-orange-500"/> 年度供应商评分</h2>
              <div className="flex items-center gap-3">
                  <button 
                    onClick={handleExportScoring}
                    className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50 text-gray-700 transition-colors"
                  >
                    <FileText className="w-4 h-4"/> 导出考评表
                  </button>
                  <div className="h-6 w-px bg-gray-300"></div>
                  <span className="text-sm text-gray-600">选择考核年度:</span>
                  <select 
                    value={scoringYear}
                    onChange={(e) => setScoringYear(Number(e.target.value))}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg p-2 focus:ring-blue-500"
                  >
                    {availableYears.map(y => <option key={y} value={y}>{y}年</option>)}
                  </select>
              </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col flex-1 min-h-0">
              <div className="overflow-auto flex-1">
                <table className="w-full text-left text-sm relative">
                    <thead className="bg-gray-50 border-b text-gray-600 sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="px-6 py-4 bg-gray-50">供应商名称</th>
                            <th className="px-6 py-4 bg-gray-50">类别</th>
                            <th className="px-6 py-4 bg-gray-50">状态</th>
                            <th className="px-6 py-4 bg-gray-50">{scoringYear}年度得分</th>
                            <th className="px-6 py-4 bg-gray-50">评级</th>
                            <th className="px-6 py-4 text-right bg-gray-50">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {scorableSuppliers.map(s => {
                            const scoreRecord = s.scoringHistory?.find(h => h.year == scoringYear);
                            const score = scoreRecord ? scoreRecord.score : null;
                            const level = getScoreLevel(score);
                            
                            return (
                                <tr key={s.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{s.name}</td>
                                    <td className="px-6 py-4 text-gray-500">{s.category}</td>
                                    <td className="px-6 py-4">
                                        {s.status === 'active' ? 
                                            <span className="text-green-600 text-xs px-2 py-0.5 bg-green-50 rounded border border-green-100">合作中</span> : 
                                            <span className="text-gray-500 text-xs px-2 py-0.5 bg-gray-100 rounded border border-gray-200">已退出 ({s.exitDate})</span>
                                        }
                                    </td>
                                    <td className="px-6 py-4">
                                        {score !== null ? <span className="font-bold text-lg">{score}</span> : <span className="text-gray-400">-</span>}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs border ${level.color}`}>
                                            {level.label}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => openScoringModal(s)} className="text-blue-600 hover:underline font-medium">
                                            {isReadOnly ? '查看评分' : (score !== null ? '修改评分' : '打分')}
                                        </button>
                                    </td>
                                </tr>
                            )
                        })}
                        {scorableSuppliers.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-gray-400">暂无待考评的供应商</td></tr>}
                    </tbody>
                </table>
              </div>
          </div>
      </div>
    );
};