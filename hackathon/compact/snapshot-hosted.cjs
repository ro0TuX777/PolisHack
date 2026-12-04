// Read-only aggregate acceptance check, executed inside /app with runtime DB access.
module.exports = async function snapshot(spec, registry) {
  const assert = require('node:assert/strict');
  const { Client } = require('pg');
  const db = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: true } });
  await db.connect();
  try {
    const consultations = [];
    for (const kind of ['LIVE', 'TEST']) {
      const cid = registry[kind].conversation_id;
      const rows = (await db.query(`SELECT c.zid,c.topic,c.description,c.auth_needed_to_vote,c.auth_needed_to_write,
        c.is_data_open,c.strict_moderation,c.is_active,c.is_draft,
        EXISTS(SELECT 1 FROM oidc_user_mappings m WHERE m.uid=c.owner) AS owned_by_real_oidc_user
        FROM conversations c JOIN zinvites z ON z.zid=c.zid WHERE z.zinvite=$1`, [cid])).rows;
      assert.equal(rows.length, 1);
      const { zid, ...conversation } = rows[0];
      assert.equal(conversation.topic, (kind === 'TEST' ? '[TEST — SYNTHETIC ONLY] ' : '') + spec.title);
      assert.equal(conversation.description, (kind === 'TEST' ? 'SYNTHETIC ENGINEERING TEST ONLY — not real consultation responses.\n\n' : '') + spec.question + '\n\n' + spec.introduction);
      assert.equal(conversation.auth_needed_to_vote, false);
      assert.equal(conversation.auth_needed_to_write, false);
      assert.equal(conversation.is_data_open, false);
      assert.equal(conversation.strict_moderation, true);
      assert.equal(conversation.is_active, true);
      assert.equal(conversation.is_draft, false);
      assert.equal(conversation.owned_by_real_oidc_user, true);
      const comments = (await db.query('SELECT txt,is_seed,active,mod FROM comments WHERE zid=$1 ORDER BY tid', [zid])).rows;
      assert.deepEqual(comments.map(c => c.txt), spec.statements);
      assert.ok(comments.every(c => c.is_seed && c.active && c.mod === 1));
      const counts = (await db.query('SELECT count(*)::int AS votes,count(DISTINCT pid)::int AS voters FROM votes WHERE zid=$1', [zid])).rows[0];
      if (kind === 'LIVE') assert.equal(counts.votes, 0, 'LIVE activity detected; review before declaring pristine');
      consultations.push({ conversation_id: cid, ...conversation, statements: comments.length,
        seeds: comments.filter(c => c.is_seed).length, ...counts, seed_texts: comments.map(c => c.txt) });
    }
    return { status: 'PASS', checked_at: new Date().toISOString(), scope: 'Read-only aggregate snapshot. TEST activity is synthetic; LIVE has exact approved content and no votes.', consultations };
  } finally { await db.end(); }
};
