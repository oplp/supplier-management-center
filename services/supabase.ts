import { createClient } from '@supabase/supabase-js';

// Configuration
const SUPABASE_URL = 'https://bkcfrcgltjdaiskbzrtz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_roqrJDVUIK1s0kUktmhrcQ_c2_8ZaPr'; 

export const BUCKET_NAME = 'supplier-files';
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
