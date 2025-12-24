import { createClient } from '@supabase/supabase-js';

// 1. 优先读取环境变量（Vercel 或本地 .env.local），如果没有读取到，才使用空字符串防报错
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// 2. 检查配置（可选，但在调试时很有用）
if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ 未检测到 Supabase 环境变量，请检查 .env.local 或 Vercel 设置');
}

// 3. 你的存储桶名字（⚠️注意：请确认你在 Supabase Storage 里建的桶是不是叫这个名字！）
export const BUCKET_NAME = 'supplier-files';

// 4. 创建并导出客户端
export const supabase = createClient(supabaseUrl, supabaseKey);
