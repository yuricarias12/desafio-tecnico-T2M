const api = require('../../helpers/api.client');
const { INVALID_PAYLOADS, SECURITY_PAYLOADS, BOUNDARY_IDS } = require('../../fixtures/books.fixtures');

// ── NEG-01: IDs Inválidos ─────────────────────────────────────────────────────
describe('🚫 NEG-01 — IDs Inválidos', () => {

  // TC_BOOKS_009 — confirmado via Postman: 400 com mensagem estruturada
  test('TC_BOOKS_009 — GET /Books/abc retorna 400 com mensagem de validação', async () => {
    const res = await api.get('/api/v1/Books/abc');
    expect(res.status).toBe(400);
    expect(res.body.status).toBe(400);
    expect(res.body.errors).toHaveProperty('id');
    expect(res.body.errors.id[0]).toContain('abc');
    console.log('✅ TC_BOOKS_009 — 400 confirmado. Swagger UI bloqueia strings (client-side).');
  });

  // TC_BOOKS_010 — confirmado: 404 com body RFC 7231
  test('TC_BOOKS_010 — GET /Books/0 retorna 404 Not Found', async () => {
    const res = await api.get(`/api/v1/Books/${BOUNDARY_IDS.zero}`).expect(404);
    expect(res.body).toHaveProperty('status', 404);
    expect(res.body).toHaveProperty('title', 'Not Found');
  });

  // TC_BOOKS_011 — confirmado: 404 com body RFC 7231
  test('TC_BOOKS_011 — GET /Books/-1 retorna 404 Not Found', async () => {
    const res = await api.get(`/api/v1/Books/${BOUNDARY_IDS.negative}`).expect(404);
    expect(res.body).toHaveProperty('status', 404);
    expect(res.body).toHaveProperty('title', 'Not Found');
  });

  // TC_BOOKS_008 — sem stack trace
  test('TC_BOOKS_008 — GET /Books/999999 sem stack trace exposto', async () => {
    const res = await api.get('/api/v1/Books/999999').expect(404);
    const body = JSON.stringify(res.body);
    expect(body).not.toMatch(/StackTrace/i);
    expect(body).not.toMatch(/System\.Exception/i);
  });

  // TC_BOOKS_013 — confirmado: 404, sem 502
  test('TC_BOOKS_013 — GET /Books/2147483647 retorna resposta controlada (não 500/502)', async () => {
    const res = await api.get(`/api/v1/Books/${BOUNDARY_IDS.intMax}`);
    expect(res.status).not.toBe(500);
    expect(res.status).not.toBe(502);
    console.log(`TC_BOOKS_013 — Status: ${res.status} (esperado 404, sem erro de infraestrutura)`);
  });
});

// ── NEG-02: Payloads Inválidos no POST ────────────────────────────────────────
describe('🚫 NEG-02 — Payloads Inválidos no POST (BUG-001, BUG-002, BUG-010)', () => {

  // TC_BOOKS_017 — BUG-001 confirmado
  test('TC_BOOKS_017 — POST sem title: documentar BUG-001', async () => {
    const res = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send(INVALID_PAYLOADS.missingTitle);

    console.log(`TC_BOOKS_017 — POST sem title: status ${res.status}`);
    if (res.status === 200) {
      console.warn('🐛 BUG-001 ATIVO: API aceitou POST sem title obrigatório.');
      console.warn(`   Title retornado: "${res.body.title}"`);
    } else {
      expect([400, 422]).toContain(res.status);
    }
  });

  // TC_BOOKS_018 — BUG-002 confirmado
  test('TC_BOOKS_018 — POST body vazio {}: documentar BUG-002', async () => {
    const res = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send(INVALID_PAYLOADS.emptyBody);

    console.log(`TC_BOOKS_018 — POST body vazio: status ${res.status}`);
    if (res.status === 200) {
      console.warn('🐛 BUG-002 ATIVO: API aceitou body completamente vazio {}.');
    } else {
      expect([400, 422]).toContain(res.status);
    }
  });

  // TC_BOOKS_020 — BUG-010 confirmado
  test('TC_BOOKS_020 — POST title vazio: documentar BUG-010', async () => {
    const res = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send(INVALID_PAYLOADS.emptyTitle);

    console.log(`TC_BOOKS_020 — POST title vazio: status ${res.status}`);
    if (res.status === 200) {
      console.warn('🐛 BUG-010 ATIVO: API aceitou title vazio (string vazia).');
    } else {
      expect([400, 422]).toContain(res.status);
    }
  });

  // TC_BOOKS_021 — PASSOU: publishDate inválida rejeitada corretamente
  test('TC_BOOKS_021 — POST publishDate inválida retorna 400 ✅', async () => {
    const res = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send(INVALID_PAYLOADS.invalidDate)
      .expect(400);

    expect(res.body.status).toBe(400);
    console.log('✅ TC_BOOKS_021 — publishDate inválida rejeitada com 400.');
  });

  // TC_BOOKS_025 — PASSOU: 415
  test('TC_BOOKS_025 — POST Content-Type text/plain retorna 415 ✅', async () => {
    const res = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'text/plain')
      .send('isto nao e json');

    expect([400, 415]).toContain(res.status);
    console.log(`✅ TC_BOOKS_025 — Content-Type incorreto rejeitado: ${res.status}`);
  });
});

// ── NEG-03: Tipos Incorretos ──────────────────────────────────────────────────
describe('🚫 NEG-03 — Tipos de Dados Incorretos', () => {

  // TC_BOOKS_022 — PASSOU: 400 confirmado
  test('TC_BOOKS_022 — POST pageCount como string retorna 400 ✅', async () => {
    const res = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send(INVALID_PAYLOADS.pageCountAsString)
      .expect(400);

    expect(res.body.status).toBe(400);
    expect(res.body.errors).toHaveProperty('$.pageCount');
    console.log('✅ TC_BOOKS_022 — pageCount string rejeitado com 400.');
  });

  // TC_BOOKS_019 — BUG-003 confirmado
  test('TC_BOOKS_019 — POST pageCount negativo: documentar BUG-003', async () => {
    const res = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send(INVALID_PAYLOADS.negativePageCount);

    console.log(`TC_BOOKS_019 — pageCount:-1 status: ${res.status}`);
    if (res.status === 200) {
      console.warn('🐛 BUG-003 ATIVO: API aceitou pageCount negativo (-1).');
      console.warn(`   pageCount retornado: ${res.body.pageCount}`);
    } else {
      expect([400, 422]).toContain(res.status);
    }
  });
});

// ── NEG-04: DELETE com IDs Inválidos ─────────────────────────────────────────
describe('🚫 NEG-04 — DELETE com IDs inválidos (BUG-009)', () => {

  // TC_BOOKS_036 — BUG-009 confirmado
  test('TC_BOOKS_036 — DELETE /Books/999999: documentar BUG-009', async () => {
    const res = await api.delete('/api/v1/Books/999999');

    console.log(`TC_BOOKS_036 — DELETE ID inexistente: status ${res.status}`);
    if (res.status === 200) {
      console.warn('🐛 BUG-009 ATIVO: DELETE em ID inexistente retornou 200.');
      console.warn('   FakeRestAPI não verifica existência do recurso antes de deletar.');
    } else {
      expect(res.status).toBe(404);
      console.log('✅ TC_BOOKS_036 — 404 confirmado.');
    }
  });

  // TC_BOOKS_037 — BUG-009 (idempotência)
  test('TC_BOOKS_037 — DELETE idempotência: documentar BUG-009', async () => {
    // Criar um book para deletar
    const createRes = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send({ id: 0, title: 'To Delete Twice', description: 'idempotency', pageCount: 1, excerpt: 'exc', publishDate: '2024-01-01T00:00:00' })
      .expect(200);

    const id = createRes.body.id;

    // 1ª deleção
    const del1 = await api.delete(`/api/v1/Books/${id}`);
    expect([200, 204]).toContain(del1.status);

    // 2ª deleção — esperado 404
    const del2 = await api.delete(`/api/v1/Books/${id}`);
    console.log(`TC_BOOKS_037 — 2ª deleção status: ${del2.status}`);
    if (del2.status === 200) {
      console.warn('🐛 BUG-009 ATIVO: 2ª DELETE retornou 200 — sem idempotência.');
    } else {
      expect(del2.status).toBe(404);
      console.log('✅ TC_BOOKS_037 — DELETE idempotente confirmado.');
    }
  });
});

// ── NEG-05: PUT com IDs/Payloads Inválidos ────────────────────────────────────
describe('🚫 NEG-05 — PUT inválidos (BUG-008, BUG-011)', () => {

  // TC_BOOKS_030 — BUG-008 confirmado
  test('TC_BOOKS_030 — PUT /Books/999999: documentar BUG-008', async () => {
    const res = await api
      .put('/api/v1/Books/999999')
      .set('Content-Type', 'application/json')
      .send({ id: 999999, title: 'Nao deve existir', description: 'bug', pageCount: 1, excerpt: 'exc', publishDate: '2024-01-01T00:00:00' });

    console.log(`TC_BOOKS_030 — PUT ID inexistente: status ${res.status}`);
    if (res.status === 200) {
      console.warn('🐛 BUG-008 ATIVO: PUT em ID inexistente retornou 200.');
    } else {
      expect(res.status).toBe(404);
      console.log('✅ TC_BOOKS_030 — 404 confirmado.');
    }
  });

  // TC_BOOKS_031 — BUG-011 confirmado
  test('TC_BOOKS_031 — PUT payload vazio {}: documentar BUG-011', async () => {
    const res = await api
      .put('/api/v1/Books/1')
      .set('Content-Type', 'application/json')
      .send({});

    console.log(`TC_BOOKS_031 — PUT body vazio: status ${res.status}`);
    if (res.status === 200) {
      console.warn('🐛 BUG-011 ATIVO: PUT com payload vazio retornou 200.');
    } else {
      expect([400, 422]).toContain(res.status);
      console.log('✅ TC_BOOKS_031 — payload vazio rejeitado.');
    }
  });
});
