/* Местная замена Supabase для проверок: отдаёт страницы и выполняет /rest/v1/rpc/* от имени роли anon, как PostgREST.
   Нужны PostgreSQL с выполненным supabase/setup.sql (настройки в PG*) и пакет pg. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const root = path.resolve(import.meta.dirname, '..');
const TYPE = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp'};
export const pool = new pg.Pool({max: 20});

export async function rpc(fn, args, headers = {}) {
  const c = await pool.connect();
  try {
    if (!/^[a-z_]+$/.test(fn)) return [404, {message: 'not found'}];
    await c.query('begin'); await c.query("set local role anon; set local statement_timeout='3s'");
    await c.query("select set_config('request.headers', $1, true)", [JSON.stringify(headers)]);
    const {rows} = await c.query(`select p.proargnames n, array(select format_type(t, null) from unnest(p.proargtypes) t) t from pg_proc p where p.pronamespace='public'::regnamespace and p.proname=$1`, [fn]);
    if (!rows[0]) { await c.query('rollback'); return [404, {message: `Could not find the function public.${fn} in the schema cache`}] }
    const names = rows[0].n.filter(n => n in args), cols = names.map(n => `${n} ${rows[0].t[rows[0].n.indexOf(n)]}`);
    const r = names.length ? await c.query(`select public.${fn}(${names.map(n => `${n} => a.${n}`).join(', ')}) v from json_to_record($1::json) a(${cols.join(', ')})`, [JSON.stringify(args)]) : await c.query(`select public.${fn}() v`);
    await c.query('commit'); return [200, r.rows[0].v];
  } catch (e) { await c.query('rollback'); return [e.code === '42501' ? 401 : 400, {code: e.code, message: e.message}] } finally { c.release() }
}

export function serve(port = 0, config) {
  const s = http.createServer(async (q, a) => {
    const u = new URL(q.url, 'http://x');
    const cors = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'};
    if (q.method === 'OPTIONS') { a.writeHead(204, cors); a.end(); return }
    if (u.pathname.startsWith('/rest/v1/rpc/')) {
      let b = ''; for await (const x of q) b += x;
      const [code, d] = await rpc(u.pathname.slice(13), JSON.parse(b || '{}'), {'cf-connecting-ip': '10.0.0.1', ...q.headers});
      a.writeHead(code, {...cors, 'Content-Type': 'application/json'}); a.end(JSON.stringify(d)); return;
    }
    const f = path.join(root, u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname);
    if (config && u.pathname === '/config.js') { a.writeHead(200, {'Content-Type': 'text/javascript'}); a.end('window.QUEST=' + JSON.stringify(config)); return }
    if (!f.startsWith(root) || !fs.existsSync(f)) { a.writeHead(404); a.end(); return }
    a.writeHead(200, {'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(a);
  });
  return new Promise(r => s.listen(port, () => r(s)));
}
