import React from 'react';
import { 
  FileText, FileBadge, Award, Users, CreditCard, Camera, Paperclip
} from 'lucide-react';
import { BusinessSegment, DocCategory, ScoringCriteriaItem } from './types';

export const BUSINESS_SEGMENTS: BusinessSegment[] = [
  { id: 'community', label: '社区', color: 'bg-blue-100 text-blue-700 border-blue-200', activeColor: 'bg-blue-600 text-white' },
  { id: 'ecommerce', label: '电商', color: 'bg-purple-100 text-purple-700 border-purple-200', activeColor: 'bg-purple-600 text-white' },
  { id: 'rental', label: '租售', color: 'bg-orange-100 text-orange-700 border-orange-200', activeColor: 'bg-orange-600 text-white' },
  { id: 'tourism', label: '旅游', color: 'bg-green-100 text-green-700 border-green-200', activeColor: 'bg-green-600 text-white' },
  { id: 'catering', label: '餐饮', color: 'bg-pink-100 text-pink-700 border-pink-200', activeColor: 'bg-pink-600 text-white' },
  { id: 'other', label: '其他', color: 'bg-gray-100 text-gray-700 border-gray-200', activeColor: 'bg-gray-600 text-white' }
];

export const SCORING_CRITERIA: ScoringCriteriaItem[] = [
  { id: 'reputation', label: '信誉', max: 10 },
  { id: 'quality', label: '服务质量', max: 15 },
  { id: 'attitude', label: '服务态度', max: 15 },
  { id: 'personnel', label: '服务人员', max: 15 },
  { id: 'communication', label: '现场沟通', max: 10 },
  { id: 'rectification', label: '整改及时性', max: 10 },
  { id: 'safety', label: '现场安全', max: 15 },
  { id: 'contract', label: '合约执行情况', max: 10 },
];

export const DOC_CATEGORIES: DocCategory[] = [
  { id: 'info_reg_form', label: '供方信息登记表', required: true, icon: <FileText className="w-3.5 h-3.5 text-blue-600"/>, single: true },
  { id: 'license', label: '营业执照', required: true, icon: <FileBadge className="w-3.5 h-3.5 text-blue-600"/>, single: true },
  { id: 'permit', label: '经营许可证', required: false, icon: <Award className="w-3.5 h-3.5 text-orange-500"/>, single: false },
  { id: 'legal_rep_id', label: '法人身份证正反面', required: false, icon: <Users className="w-3.5 h-3.5 text-green-600"/>, single: false },
  { id: 'bank_account', label: '开户信息+结算账号', required: true, icon: <CreditCard className="w-3.5 h-3.5 text-purple-600"/>, single: true },
  { id: 'contact_id', label: '对接负责人身份证及电话', required: false, icon: <Users className="w-3.5 h-3.5 text-green-600"/>, single: false },
  { id: 'inspection_report', label: '经营类合作方考察报告', required: true, icon: <FileText className="w-3.5 h-3.5 text-red-600"/>, single: true },
  { id: 'entry_process', label: '入库流程', required: false, icon: <FileText className="w-3.5 h-3.5 text-teal-600"/>, single: false },
  { id: 'company_photos', label: '公司照片', subLabel: '门牌/门头/内景/前台', required: false, icon: <Camera className="w-3.5 h-3.5 text-indigo-600"/>, single: false },
  { id: 'contract', label: '采购合同协议', required: true, icon: <FileText className="w-3.5 h-3.5 text-blue-800"/>, single: false },
  { id: 'quotation', label: '供应商提供产品报价单', required: false, icon: <FileText className="w-3.5 h-3.5 text-gray-500"/>, single: false },
  { id: 'other_materials', label: '其它材料', required: false, icon: <Paperclip className="w-3.5 h-3.5 text-gray-600"/>, single: false }
];