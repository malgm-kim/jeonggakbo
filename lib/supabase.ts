import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hersvxsbavqbfycxupil.supabase.co';
const supabaseKey = 'sb_publishable_wMHYHLMdtDBqB1KQWLjkHw_UQ_dutDm';

export const supabase = createClient(supabaseUrl, supabaseKey);
