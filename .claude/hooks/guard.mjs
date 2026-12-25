/**
 * The owner's limits, checked by code before every ElevenLabs or Windsor.ai call. This guard can only refuse. It never approves anything:
 * a voice take or an upload that is within the limits is still put to the owner, as .claude/settings.json asks.
 * An attempt is written to ledger.json before it is sent, so a retry can never pay twice or upload twice.
 */
import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { existsSync, readFileSync, writeFileSync } from 'node:fs'; import { dirname, relative, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), at = f => resolve(ROOT, f), json = f => JSON.parse(readFileSync(at(f), 'utf8')), sha = x => createHash('sha256').update(x).digest('hex'), flat = t => String(t || '').replace(/\s+/g, ' ').trim(), WEEK = 6048e5;
const READ = new Set(['get_data', 'get_connectors', 'get_fields', 'get_options', 'list_actions', 'get_action_history', 'creative_get_flow_run_status', 'creative_list_voices', 'account_get_usage']);
let raw = ''; process.stdin.on('data', d => raw += d).on('end', () => {
  const no = why => { console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: why } })); process.exit(0); };
  let post = false;
  try {
    const j = JSON.parse(raw), i = j.tool_input || {}, tool = String(j.tool_name).split('__').pop(), now = Date.now(); post = j.hook_event_name === 'PostToolUse';
    if (/^(Edit|Write)$/.test(j.tool_name)) { const f = relative(ROOT, resolve(ROOT, i.file_path || '')); if (!post && /^(config\.json|ledger\.json|\.claude\/|tools\/)/.test(f)) no('The limits, the ledger and the tools are the owner\'s to change. Report the problem instead.'); return; }
    const C = json('config.json'), L = json('ledger.json'), save = () => writeFileSync(at('ledger.json'), JSON.stringify(L, null, 1) + '\n'), slugs = json('topics.json').map(t => t.slug), V = s => `videos/${s}/`, file = f => existsSync(at(f)) ? readFileSync(at(f), 'utf8') : '';
    if (post) {
      const r = typeof j.tool_response === 'string' ? j.tool_response : JSON.stringify(j.tool_response || ''), clean = r.replace(/\\+"/g, '"');
      if (tool === 'creative_generate_speech' && i.estimate_only !== true) { const t = L.takes.find(x => x.id === sha(flat(i.prompt)).slice(0, 16)); if (t) { t.flow = /"flow_id":\s*"([\w-]+)"/.exec(clean)?.[1] || 'unknown'; save(); } }
      if (tool === 'youtube_upload_video') { const u = L.uploads.find(x => x.url === i.video_url); if (u) { u.video = (/(?:youtu\.be\/|watch\?v=|shorts\/)([\w-]{11})/.exec(clean) || /"(?:video_)?id":\s*"([\w-]{11})"/.exec(clean))?.[1] || 'unknown'; save(); } }
      return;
    }
    if (READ.has(tool)) return;
    if (tool === 'creative_generate_speech') {
      if (i.estimate_only === true) return;
      const text = flat(i.prompt), id = sha(text).slice(0, 16), slug = slugs.find(s => text && flat(file(V(s) + 'voiceover.txt')) === text);
      if (i.generations_count !== 1) no('generations_count must be 1. The default of 2 is charged twice.');
      if (text.length > C.max_characters) no(`${text.length} characters. The limit is ${C.max_characters}.`);
      if (i.voice_id !== C.voice_id || i.model_id !== C.voice_model) no('Use voice_id and voice_model from config.json.');
      if (!slug) no('The text must be exactly voiceover.txt of a video listed in topics.json.');
      if ((file(V(slug) + 'sources.md').match(/https:\/\//g) || []).length < 3) no('Write sources.md with three sources first.');
      if (L.takes.some(t => t.id === id || t.slug === slug)) no('A take for this video was already requested. Look it up by its flow in ledger.json. Never request it again.');
      if (L.takes.filter(t => now - Date.parse(t.at) < WEEK).length >= C.max_takes_per_week) no(`This week's ${C.max_takes_per_week} takes are used.`);
      L.takes.push({ id, slug, at: new Date(now).toISOString(), characters: text.length }); save(); return;
    }
    const media = (url, ext) => { const m = /^https:\/\/raw\.githubusercontent\.com\/([\w.-]+\/[\w.-]+)\/([0-9a-f]{40})\/([a-z0-9-]+)\.(mp4|png)$/.exec(url || ''); if (!m || m[4] !== ext) return null; const git = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 2e8 }); if (!git('remote', 'get-url', 'origin').toString().trim().replace(/\.git$/, '').toLowerCase().endsWith('/' + m[1].toLowerCase())) return null; return slugs.includes(m[3]) ? { slug: m[3], sha: sha(git('cat-file', 'blob', `${m[2]}:${m[3]}.${ext}`)) } : null; };
    if (tool === 'youtube_upload_video') {
      const f = media(i.video_url, 'mp4'); if (!f) no('video_url must be the link that tools/media.mjs printed.'); const q = JSON.parse(file(V(f.slug) + 'qa.json') || '{}'), when = Date.parse(i.publish_at || ''), h = (when - now) / 36e5;
      if (!q.pass || q.sha256 !== f.sha) no('This exact film has not passed tools/qa.mjs.');
      if (i.privacy_status !== 'private') no('Upload as private. publish_at makes it public after the veto time.');
      if (!(h >= C.veto_hours - .1 && h <= C.veto_hours + 72)) no(`publish_at must be at least ${C.veto_hours} hours from now, and within three days after that.`);
      if (i.made_for_kids !== C.made_for_kids) no(`made_for_kids must be ${C.made_for_kids}.`);
      if (i.title !== q.title) no('The title must be the one in title.txt that passed the checks.');
      if (flat(i.description) !== flat(file(V(f.slug) + 'description.txt'))) no('The description must be the one in description.txt.');
      if (L.uploads.some(u => u.slug === f.slug)) no('This video was already sent to YouTube. Check the channel with get_data. Never send it again.');
      if (L.uploads.filter(u => now - Date.parse(u.at) < WEEK).length >= C.max_uploads_per_week) no(`This week's ${C.max_uploads_per_week} uploads are used.`);
      L.uploads.push({ slug: f.slug, at: new Date(now).toISOString(), url: i.video_url, publish_at: new Date(when).toISOString() }); save(); return;
    }
    const u = L.uploads.find(x => x.video === i.video_id && /^[\w-]{11}$/.test(x.video || ''));
    if (tool === 'youtube_update_video_thumbnail') { if (!u) no('Only videos the autopilot uploaded.'); if (media(i.image_url, 'png')?.slug !== u.slug) no('image_url must be the link that tools/media.mjs printed for this video.'); return; }
    if (tool === 'youtube_update_video_details') {
      if (!u) no('Only videos the autopilot uploaded.'); const extra = Object.keys(i).filter(k => i[k] != null && !['account', 'video_id', 'privacy_status', 'publish_at'].includes(k));
      if (extra.length || (i.privacy_status && i.privacy_status !== 'private') || (i.publish_at && !(Date.parse(i.publish_at) > Date.parse(u.publish_at)))) no('The autopilot may only hold a video back: private, or a later publish_at.');
      return;
    }
    no(`${tool} is not part of the autopilot.`);
  } catch (e) { if (!post) no('The guard could not check this call: ' + String(e.message).slice(0, 200)); }
});
