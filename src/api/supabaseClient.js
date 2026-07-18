// src/api/supabaseClient.js
import { createClient } from "@supabase/supabase-js";

// رابط المشروع (URL) و API Key الخاص بالمشروع
const SUPABASE_URL = "https://cktaflbsrgkrifqllfbq.supabase.co"; // استبدلي بالرابط الخاص بك
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNrdGFmbGJzcmdrcmlmcWxsZmJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNjI4NTAsImV4cCI6MjA3MzYzODg1MH0.eSl66XNMZlIAA9lZwY0dPPtQTQxcc2naXJ7bxAvPvfY"; // استبدلي بالمفتاح الخاص بك

// إنشاء كائن Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);