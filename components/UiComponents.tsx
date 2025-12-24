import React from 'react';
import { CheckCircle, Clock, AlertCircle, X as XIcon } from 'lucide-react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    active: 'bg-green-100 text-green-700 border-green-200',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    expired: 'bg-red-100 text-red-700 border-red-200',
    blacklisted: 'bg-gray-100 text-gray-700 border-gray-200'
  };
  const icons: Record<string, React.ReactNode> = {
    active: <CheckCircle className="w-3 h-3 mr-1" />,
    pending: <Clock className="w-3 h-3 mr-1" />,
    expired: <AlertCircle className="w-3 h-3 mr-1" />,
    blacklisted: <XIcon className="w-3 h-3 mr-1" />
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles.active}`}>
      {icons[status]}
      {status === 'active' ? '合作中' : status === 'pending' ? '审核中' : status === 'expired' ? '已过期' : '已拉黑'}
    </span>
  );
};

export const getDaysRemaining = (endDate: string) => {
    if (!endDate) return 9999;
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0); 
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    const diffTime = end.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getScoreLevel = (score: number | undefined | null) => {
    if (score === null || score === undefined) return { label: '未评分', color: 'text-gray-400 bg-gray-100' };
    const num = Number(score);
    if (num >= 90) return { label: '优秀', color: 'text-green-700 bg-green-100 border-green-200' };
    if (num >= 80) return { label: '良好', color: 'text-blue-700 bg-blue-100 border-blue-200' };
    if (num >= 60) return { label: '合格', color: 'text-yellow-700 bg-yellow-100 border-yellow-200' };
    return { label: '不合格', color: 'text-red-700 bg-red-100 border-red-200' };
};
