/* Связь с базой: вход, загрузка игры, общее состояние. Все проверки прав выполняет база (supabase/setup.sql). */
const role = key => { try { return JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role } catch { return '' } };

export function connect({url, key} = {}) {
  url = (url || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, ''); key = (key || '').trim();
  if (!url || !key) throw new Error('not_configured');
  if (key.startsWith('sb_secret_') || role(key) === 'service_role') throw new Error('secret_key');

  /* ошибки: err.code — ответ базы (no_session, host_only…), 'net' — нет связи */
  async function rpc(fn, args, ms = 10000) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), ms);
    try {
      const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'}, body: JSON.stringify(args), signal: stop.signal});
      const d = await r.json();
      if (r.ok) return d;
      throw Object.assign(new Error(d.message || r.status), {code: r.status >= 500 || r.status === 429 ? 'net' : d.message || 'http_' + r.status});
    } catch (e) {
      throw e.code && typeof e.code === 'string' ? e : Object.assign(new Error('net'), {code: 'net'});
    } finally { clearTimeout(timer) }
  }
  return {rpc, forToken: token => session(rpc, token)};
}

function session(rpc, p_token) {
  const call = (fn, args, ms) => rpc(fn, {p_token, ...args}, ms);

  async function file(p_name) {
    const f = await call('quest_file', {p_name}, 40000);
    if (!f) return '';
    const bytes = Uint8Array.from(atob(f.data), c => c.charCodeAt(0));
    return URL.createObjectURL(new Blob([bytes], {type: f.mime}));
  }

  /* Один запрос за раз: сначала отправляем свои изменения, иначе спрашиваем, что нового.
     Ответ не применяем, если за это время появились новые свои изменения. */
  function link(ver, {onState, onOnline, onLogout}) {
    let host = null, heroes = {}, busy = false, timer = 0, fails = 0, stopped = false;
    const mine = () => host || Object.keys(heroes).length;
    const merge = (a, b) => ({...a, ...b, ...(a?.h || b?.h ? {h: Object.fromEntries([...new Set([...Object.keys(a?.h || {}), ...Object.keys(b?.h || {})])].map(k => [k, {...a?.h?.[k], ...b?.h?.[k]}]))} : {})});
    const take = d => { if (mine() || !d.state || d.ver === ver) return; ver = d.ver; onState(d) };
    const plan = ms => { clearTimeout(timer); if (!stopped) timer = setTimeout(tick, ms) };
    async function tick() {
      if (busy || stopped) return;
      if (document.hidden && !mine()) return;
      busy = true;
      const h = host, id = h ? null : Object.keys(heroes)[0], p = id && heroes[id];
      host = null; if (id) delete heroes[id];
      try {
        const d = h ? await call('quest_host_set', {p_patch: h}) : id ? await call('quest_player_set', {p_hero: id, p_patch: p}) : await call('quest_state', {p_ver: ver});
        fails = 0; onOnline(true); take(d);
      } catch (e) {
        if (e.code === 'no_session') { stopped = true; onLogout(); return }
        if (e.code === 'net') {
          if (h) host = merge(h, host); if (id) heroes[id] = {...p, ...heroes[id]};
          if (++fails > 1) onOnline(false);
        } else { console.error(e); ver = 0 }
      } finally { busy = false }
      plan(fails ? Math.min(5000, 1000 * fails) : mine() ? 0 : 1500);
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) plan(0) });
    addEventListener('online', () => plan(0));
    return {
      start: () => plan(1500),
      host: patch => { host = merge(host, patch); plan(0) },
      player: (id, patch) => { heroes[id] = {...heroes[id], ...patch}; plan(0) },
      code: async p_code => { try { const d = await call('quest_code', {p_code}); take(d); return d } catch (e) { return {ok: false, error: 'net'} } }
    };
  }
  return {load: () => call('quest_load', {}, 20000), file, link};
}
