import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConfig { url:string; anonKey:string; }
let clientInstance: SupabaseClient | null = null;
export function getStoredSupabaseConfig(): SupabaseConfig {
  return { url:String(import.meta.env.VITE_SUPABASE_URL||'').trim(), anonKey:String(import.meta.env.VITE_SUPABASE_ANON_KEY||'').trim() };
}
export function saveStoredSupabaseConfig(_config: SupabaseConfig): void { clientInstance=null; }
export function getSupabaseClient(): SupabaseClient | null {
  if(clientInstance) return clientInstance;
  const cfg=getStoredSupabaseConfig();
  if(!cfg.url||!cfg.anonKey||!cfg.url.startsWith('http')) return null;
  clientInstance=createClient(cfg.url,cfg.anonKey,{auth:{persistSession:false,autoRefreshToken:false}});
  return clientInstance;
}
export function isSupabaseConfigured(){ const c=getStoredSupabaseConfig(); return Boolean(c.url&&c.anonKey&&c.url.startsWith('http')); }
export async function checkSupabaseConnection() {
  try {
    const t0 = performance.now();
    const r = await fetch('/api/admin/cloud-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'status', lightweight: true }),
    });
    const fallbackMs = Math.max(1, Math.round(performance.now() - t0));
    const d = await r.json();
    const connected = Boolean(r.ok && d?.configured && d?.online);
    const latencyMs: number | null = connected
      ? (typeof d?.latencyMs === 'number' && d.latencyMs > 0 ? d.latencyMs : fallbackMs)
      : null;
    return {
      connected,
      configured: Boolean(d?.configured),
      latencyMs,
      provider: String(d?.provider || (connected ? 'Supabase PostgreSQL' : 'Bộ nhớ cục bộ (Local)')),
      message: String(d?.message || ''),
      source: 'server' as const,
    };
  } catch (e: any) {
    return {
      connected: false,
      configured: false,
      latencyMs: null as number | null,
      provider: 'Bộ nhớ cục bộ (Local)',
      message: e?.message || 'Không thể kết nối Supabase',
      source: 'none' as const,
    };
  }
}
export async function pushDataToSupabaseCloud(_payload:Record<string,any>){ return {success:false,message:'Không còn cơ chế snapshot/local sync; mọi mutation ghi trực tiếp vào Supabase.'}; }
