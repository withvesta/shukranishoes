// Supabase Configuration for Shukrani Shoes
const SUPABASE_URL = 'https://wtvqmclmongymrfmrdah.supabase.co'; // Replace with your Project URL
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind0dnFtY2xtb25neW1yZm1yZGFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxNDcwOTEsImV4cCI6MjA5MzcyMzA5MX0.5XDe_rzaXoOauknXWozChBf8_B-Hw7YkPF6uutFE7qg'; // Replace with your Anon Key

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
window.db = supabaseClient; // For consistency with old code if needed, but we'll update shuku.js to use supabaseClient directly or rename it.
