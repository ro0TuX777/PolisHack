// Operator-only bootstrap, run inside the existing API container from /app.
// Invokes native handlers for the sole real OIDC owner. No user JWT is minted,
// credentials are not read, and no public authentication middleware is changed.
async function bootstrapPrd01(spec) {
  const assert = require('node:assert/strict');
  const { Client } = require('pg');
  const routes = require(process.cwd() + '/dist/src/routes/conversations');
  const comments = require(process.cwd() + '/dist/src/routes/comments');
  const db = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: true } });
  await db.connect();
  try {
    const owners = (await db.query('SELECT uid FROM users WHERE is_owner=true AND uid IN (SELECT uid FROM oidc_user_mappings)')).rows;
    assert.equal(owners.length, 1, 'Identify the intended owner before bootstrap when multiple OIDC owners exist');
    const uid = owners[0].uid;
    const origin = 'https://' + process.env.API_PROD_HOSTNAME;
    async function invoke(handler, params) {
      return new Promise((resolve, reject) => {
        let status = 200;
        const timer = setTimeout(() => reject(new Error('Native handler timed out; inspect state before retry')), 30000);
        const res = {
          status(code) { status = code; return this; },
          json(body) {
            clearTimeout(timer);
            if (status >= 400) reject(new Error(body.error || 'Native handler refused request'));
            else resolve(body);
          }
        };
        const req = { p: { uid, ...params }, protocol: 'https', headers: { host: process.env.API_PROD_HOSTNAME } };
        Promise.resolve(handler(req, res)).catch(error => { clearTimeout(timer); reject(error); });
      });
    }
    const result = {};
    for (const kind of ['TEST', 'LIVE']) {
      const topic = kind === 'LIVE' ? spec.title : '[TEST — SYNTHETIC ONLY] ' + spec.title;
      const description = (kind === 'TEST' ? 'SYNTHETIC ENGINEERING TEST ONLY — not real consultation responses.\n\n' : '') + spec.question + '\n\n' + spec.introduction;
      let rows = (await db.query('SELECT zid FROM conversations WHERE owner=$1 AND topic=$2', [uid, topic])).rows;
      assert.ok(rows.length <= 1, 'Duplicate consultation titles require operator review');
      if (!rows.length) {
        await invoke(routes.handle_POST_conversations, {
          topic, description, is_active: true, is_draft: false, is_anon: true,
          is_data_open: false, profanity_filter: false, spam_filter: false,
          strict_moderation: true, owner_sees_participation_stats: false,
          short_url: false, context: '', treevite_enabled: false, topics_enabled: false, send_created_email: false
        });
        rows = (await db.query('SELECT zid FROM conversations WHERE owner=$1 AND topic=$2', [uid, topic])).rows;
      }
      assert.equal(rows.length, 1);
      const zid = rows[0].zid;
      const initialVotes = Number((await db.query('SELECT count(*) AS n FROM votes WHERE zid=$1', [zid])).rows[0].n);
      assert.equal(initialVotes, 0, 'Consultation already has activity; stop before changing settings');
      const existing = (await db.query('SELECT txt,is_seed FROM comments WHERE zid=$1', [zid])).rows;
      assert.ok(existing.every(c => c.is_seed && spec.statements.includes(c.txt)), 'Existing non-seed content requires review; never delete it');
      assert.equal(new Set(existing.map(c => c.txt)).size, existing.length, 'Duplicate seed content requires review');
      await invoke(routes.handle_PUT_conversations, {
        zid, topic, description, is_active: true, is_draft: false, is_anon: true,
        is_data_open: false, profanity_filter: false, spam_filter: false,
        strict_moderation: true, vis_type: 1, help_type: 1, write_type: 1,
        subscribe_type: 0, auth_opt_allow_3rdparty: false,
        treevite_enabled: false, topics_enabled: false, send_created_email: false
      });
      for (const txt of spec.statements) {
        if (!existing.some(c => c.txt === txt)) {
          // Deliberately omit vote: approved seeds must not create author votes.
          await invoke(comments.handle_POST_comments, { zid, txt, is_seed: true });
        }
      }
      const seeds = (await db.query('SELECT tid,txt,is_seed,active,mod FROM comments WHERE zid=$1 ORDER BY tid', [zid])).rows;
      assert.equal(seeds.length, 12);
      assert.deepEqual(seeds.map(c => c.txt), spec.statements);
      assert.ok(seeds.every(c => c.is_seed && c.active && c.mod === 1));
      const settings = (await db.query('SELECT auth_needed_to_vote,auth_needed_to_write,is_data_open,strict_moderation FROM conversations WHERE zid=$1', [zid])).rows[0];
      assert.equal(settings.auth_needed_to_vote, false);
      assert.equal(settings.auth_needed_to_write, false);
      assert.equal(settings.is_data_open, false);
      assert.equal(settings.strict_moderation, true);
      const votes = Number((await db.query('SELECT count(*) AS n FROM votes WHERE zid=$1', [zid])).rows[0].n);
      assert.equal(votes, 0, 'Initial consultation already has activity; inspect before declaring pristine');
      const cid = (await db.query('SELECT zinvite FROM zinvites WHERE zid=$1', [zid])).rows[0].zinvite;
      result[kind] = { conversation_id: cid, url: origin + '/' + cid, seeds: seeds.length, seed_tids: seeds.map(c => c.tid), votes, settings };
    }
    return result;
  } finally { await db.end(); }
}

module.exports = bootstrapPrd01;
