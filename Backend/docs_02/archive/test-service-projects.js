const http = require('http');

function req(method, path, body, token) {
      return new Promise((resolve, reject) => {
            const opts = {
                  hostname: 'localhost', port: 3001,
                  path: '/api/v1' + path, method,
                  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
            };
            const r = http.request(opts, res => {
                  let d = '';
                  res.on('data', c => d += c);
                  res.on('end', () => { try { resolve({ s: res.statusCode, d: JSON.parse(d) }); } catch { resolve({ s: res.statusCode, d }); } });
            });
            r.on('error', reject);
            if (body) r.write(JSON.stringify(body));
            r.end();
      });
}

const ok = s => s >= 200 && s < 300;
const P = (label, cond, extra) => console.log(`  ${cond ? '✅' : '❌'} ${label}${extra ? ' — ' + extra : ''}`);

function getToken(loginResp) {
      const d = loginResp.d;
      return d.access_token || d.accessToken || d.token || (d.data && (d.data.access_token || d.data.accessToken || d.data.token));
}

function getProjects(resp) {
      const d = resp.d;
      if (Array.isArray(d)) return d;
      if (d && typeof d === 'object') {
            if (Array.isArray(d.data)) return d.data;
            for (const k of Object.keys(d)) { if (Array.isArray(d[k])) return d[k]; }
      }
      return [];
}

async function run() {
      console.log('=== SERVICE PROJECTS FULL API TEST ===\n');

      // Login
      const modR = await req('POST', '/auth/login', { email: 'mod@dailyacc247.com', password: 'Admin@123' });
      const admR = await req('POST', '/auth/login', { email: 'admin@dailyacc247.com', password: 'Admin@123' });
      const mt = getToken(modR), at = getToken(admR);
      if (!mt || !at) { console.log('Login failed'); return; }
      console.log('Both logins OK\n');

      // Get projects
      const allR = await req('GET', '/service-projects', null, mt);
      const projects = getProjects(allR);
      console.log(`Found ${projects.length} projects\n`);

      // ===== TEST 7: RATING =====
      console.log('--- TEST 7: RATING ---');
      const completed = projects.find(p => p.status === 'COMPLETED' && !p.customerRating);
      if (completed) {
            const r1 = await req('PATCH', `/service-projects/${completed.id}/rate`, { rating: 4, review: 'Dich vu tot, giao dung hen!' }, mt);
            P('Rate 4 stars', ok(r1.s), `status=${r1.s}`);
            if (!ok(r1.s)) console.log('    Error:', r1.d?.message || r1.d?.data?.message);

            const r2 = await req('PATCH', `/service-projects/${completed.id}/rate`, { rating: 5 }, mt);
            P('Rate again (should 400)', r2.s === 400, `status=${r2.s} msg=${r2.d?.message || r2.d?.data?.message}`);
      } else {
            console.log('  ⏭ No unrated COMPLETED project — skipped');
      }

      // ===== TEST 10: CODE_FIX =====
      console.log('\n--- TEST 10: CREATE CODE_FIX ---');
      const cf = await req('POST', '/service-projects', {
            serviceType: 'CODE_FIX',
            requirements: { problemDescription: 'Login bug in auth flow', expectedOutcome: 'Login works', techStack: ['React'], priority: 'normal' }
      }, mt);
      const cfD = cf.d?.data || cf.d;
      P('Create CODE_FIX', ok(cf.s), `status=${cf.s} num=${cfD?.projectNumber}`);
      if (!ok(cf.s)) console.log('    Error:', cf.d?.message || JSON.stringify(cf.d).substring(0, 150));

      // ===== TEST 11: MOBILE_APP =====
      console.log('\n--- TEST 11: CREATE MOBILE_APP ---');
      const ma = await req('POST', '/service-projects', {
            serviceType: 'MOBILE_APP',
            requirements: { platform: 'both', coreFeatures: 'Chat app', designReference: 'https://example.com' }
      }, mt);
      const maD = ma.d?.data || ma.d;
      P('Create MOBILE_APP', ok(ma.s), `status=${ma.s} num=${maD?.projectNumber}`);
      if (!ok(ma.s)) console.log('    Error:', ma.d?.message || JSON.stringify(ma.d).substring(0, 150));

      // ===== TEST 8: REVISION FLOW =====
      if (ok(cf.s) && cfD?.id) {
            const id = cfD.id;
            console.log('\n--- TEST 8: REVISION FLOW ---');

            const q = await req('PATCH', `/service-projects/admin/${id}/quote`, { quotedPrice: 3000000, estimatedDays: 5 }, at);
            P('Admin quote 3M', ok(q.s), `${q.s}`);

            const pd = await req('POST', `/service-projects/${id}/pay-deposit`, null, mt);
            P('Pay deposit', ok(pd.s), `${pd.s}`);
            if (!ok(pd.s)) console.log('    Error:', pd.d?.message || pd.d?.data?.message);

            const sw = await req('PATCH', `/service-projects/admin/${id}/status`, { status: 'IN_PROGRESS' }, at);
            P('Start work', ok(sw.s), `${sw.s}`);

            const sr = await req('PATCH', `/service-projects/admin/${id}/status`, { status: 'REVIEW' }, at);
            P('Send review', ok(sr.s), `${sr.s}`);

            const rv = await req('PATCH', `/service-projects/${id}/revision`, { revisionNote: 'Chua dung, can sua' }, mt);
            P('Request revision', ok(rv.s), `${rv.s}`);
            if (!ok(rv.s)) console.log('    Error:', rv.d?.message || rv.d?.data?.message);

            // After revision, status should go back to allow admin to resubmit
            const chkRev = await req('GET', `/service-projects/${id}`, null, mt);
            const revData = chkRev.d?.data || chkRev.d;
            console.log(`  Status after revision: ${revData?.status}`);

            if (revData?.status === 'REVISION' || revData?.status === 'IN_PROGRESS') {
                  const rs = await req('PATCH', `/service-projects/admin/${id}/status`, { status: 'REVIEW' }, at);
                  P('Admin resubmit', ok(rs.s), `${rs.s}`);
            }

            const ap = await req('PATCH', `/service-projects/${id}/approve`, null, mt);
            P('Approve delivery', ok(ap.s), `${ap.s}`);
            if (!ok(ap.s)) console.log('    Error:', ap.d?.message || ap.d?.data?.message);

            const chk = await req('GET', `/service-projects/${id}`, null, mt);
            const chkData = chk.d?.data || chk.d;
            P('Final status', true, `status=${chkData?.status}`);

            // If FINAL_PAYMENT, pay final
            if (chkData?.status === 'FINAL_PAYMENT') {
                  const pf = await req('POST', `/service-projects/${id}/pay-final`, null, mt);
                  P('Pay final', ok(pf.s), `${pf.s}`);
                  const chk2 = await req('GET', `/service-projects/${id}`, null, mt);
                  const chk2D = chk2.d?.data || chk2.d;
                  P('Final status after pay', chk2D?.status === 'COMPLETED', `status=${chk2D?.status}`);
            }
      }

      // ===== TEST 9: CANCEL + REFUND =====
      if (ok(ma.s) && maD?.id) {
            const id = maD.id;
            console.log('\n--- TEST 9: CANCEL + REFUND ---');

            const q2 = await req('PATCH', `/service-projects/admin/${id}/quote`, { quotedPrice: 15000000, estimatedDays: 30 }, at);
            P('Admin quote 15M', ok(q2.s), `${q2.s}`);

            const pd2 = await req('POST', `/service-projects/${id}/pay-deposit`, null, mt);
            P('Pay deposit 4.5M', ok(pd2.s), `${pd2.s}`);
            if (!ok(pd2.s)) console.log('    Error:', pd2.d?.message || pd2.d?.data?.message);

            // Bad refund > paid
            const br = await req('PATCH', `/service-projects/admin/${id}/cancel`, { cancelReason: 'Test bad', refundAmount: 10000000 }, at);
            P('Bad refund 10M>4.5M (expect 400)', br.s === 400, `${br.s} msg=${(br.d?.message || br.d?.data?.message || '').substring(0, 80)}`);

            // Good cancel
            const cn = await req('PATCH', `/service-projects/admin/${id}/cancel`, { cancelReason: 'Khach doi y', refundAmount: 4500000 }, at);
            P('Cancel + refund 4.5M', ok(cn.s), `${cn.s}`);
            if (!ok(cn.s)) console.log('    Error:', cn.d?.message || cn.d?.data?.message);

            const chk2 = await req('GET', `/service-projects/${id}`, null, mt);
            const chk2D = chk2.d?.data || chk2.d;
            P('Final status = CANCELLED', chk2D?.status === 'CANCELLED', `status=${chk2D?.status}`);
      }

      console.log('\n=== ALL TESTS COMPLETE ===');
}

run().catch(e => console.error('FATAL:', e));
