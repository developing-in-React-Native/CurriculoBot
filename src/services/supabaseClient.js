import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://fhcrfgbjpxpxbwppdzfj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZoY3JmZ2JqcHhweGJ3cHBkemZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk3NDMyNjUsImV4cCI6MjA2NTMxOTI2NX0.s_Ud5zSv1hpxTKBZuXY3b_q32lQiteRlBzZ8Lwm_t5Y';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  global: {
    headers: {
      'X-Client-Info': 'curriculo-bot-app',
    },
  },
  db: {
    schema: 'public',
  },
  realtime: {
    channels: [],
    endpoint: undefined,
  },
});