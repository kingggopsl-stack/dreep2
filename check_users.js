import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUsers() {
  const { data, error } = await supabase.from('profiles').select('username, id').limit(10);
  if (error) {
    console.error('Error fetching users:', error);
  } else {
    console.log('Recent Users:', data);
  }
}

checkUsers();
