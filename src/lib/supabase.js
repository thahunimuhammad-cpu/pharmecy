import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://jotinpsnfydhiunexzzz.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpvdGlucHNuZnlkaGl1bmV4enp6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2OTg3ODAsImV4cCI6MjA3OTI3NDc4MH0.aZkW0Aw8lwlQuTD981BteM9L7rMbY2miRC6ZMCTIW2M"
export const supabase = createClient(supabaseUrl, supabaseAnonKey)