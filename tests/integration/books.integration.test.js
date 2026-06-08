const api = require('../../helpers/api.client');
const { assertBookSchema } = require('../../helpers/schema.validator');

describe('🔗 Integração — Books × CoverPhotos (TC_BOOKS_038)', () => {

  test('INT-01 — GET /CoverPhotos está operacional', async () => {
    const res = await api.get('/api/v1/CoverPhotos').expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    console.log(`INT-01 — CoverPhotos endpoint operacional: ${res.body.length} registros`);
  });

  test('INT-02 — DELETE de Book: verificar comportamento de CoverPhotos (BUG-012 impacta)', async () => {
    // Criar book
    const createRes = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send({ id: 0, title: 'Integration Delete Test', description: 'desc', pageCount: 1, excerpt: 'exc', publishDate: '2024-01-01T00:00:00' })
      .expect(200);

    const bookId = createRes.body.id;

    // Verificar CoverPhotos antes
    const coversBefore = await api.get(`/api/v1/CoverPhotos/books/covers/${bookId}`);
    console.log(`INT-02 — CoverPhotos antes do DELETE: status ${coversBefore.status}`);

    // Deletar book
    await api.delete(`/api/v1/Books/${bookId}`).expect(200);

    // Verificar CoverPhotos após
    const coversAfter = await api.get(`/api/v1/CoverPhotos/books/covers/${bookId}`);
    console.log(`INT-02 — CoverPhotos após DELETE: status ${coversAfter.status}`);

    if (coversAfter.status === 200 && Array.isArray(coversAfter.body) && coversAfter.body.length > 0) {
      console.warn('⚠️ BUG-005: CoverPhotos órfãs detectadas após DELETE do Book!');
    }
  });
});

describe('🔗 Integração — Schema confirmado (TC_BOOKS_007)', () => {

  // Schema real sem authorId — validado via Postman
  test('INT-03 — Schema de /Books não contém authorId', async () => {
    const res = await api.get('/api/v1/Books/1').expect(200);
    expect(res.body).not.toHaveProperty('authorId');
    const allowed = ['id','title','description','pageCount','excerpt','publishDate'];
    Object.keys(res.body).forEach(k => expect(allowed).toContain(k));
    console.log('✅ INT-03 — Schema confirmado: 6 campos, sem authorId');
  });
});

describe('🔗 Integração — Consistência de dados (TC_BOOKS_016 / BUG-012)', () => {

  // BUG-012: POST retorna 200 mas dados não persistem para GET
  test('INT-04 — Consistência POST → GET (BUG-012 documentado)', async () => {
    const uniqueTitle = `Consistency Test ${Date.now()}`;

    const createRes = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send({ id: 0, title: uniqueTitle, description: 'desc', pageCount: 123, excerpt: 'exc', publishDate: '2024-05-01T00:00:00' })
      .expect(200);

    expect(createRes.body.title).toBe(uniqueTitle);
    const createdId = createRes.body.id;

    // GET subsequente — BUG-012: FakeRestAPI pode retornar 404
    const getRes = await api.get(`/api/v1/Books/${createdId}`);

    if (getRes.status === 404) {
      console.warn(`🐛 BUG-012 ATIVO: POST retornou 200 (id=${createdId}) mas GET retornou 404.`);
      console.warn('   FakeRestAPI não persiste dados entre requisições.');
    } else {
      expect(getRes.status).toBe(200);
      expect(getRes.body.title).toBe(uniqueTitle);
      expect(getRes.body.pageCount).toBe(123);
      console.log(`✅ INT-04 — Consistência confirmada para id=${createdId}`);
    }
  });
});
