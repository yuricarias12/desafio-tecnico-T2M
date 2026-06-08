const api = require('../../helpers/api.client');
const { assertBookSchema, assertBooksArraySchema } = require('../../helpers/schema.validator');
const { VALID_BOOK_PAYLOAD } = require('../../fixtures/books.fixtures');

describe('📋 Schema — GET /api/v1/Books (TC_BOOKS_002) ✅ PASSOU', () => {
  let booksResponse;

  beforeAll(async () => {
    const res = await api.get('/api/v1/Books').expect(200);
    booksResponse = res.body;
  });

  test('Response body é um array não vazio', () => {
    expect(Array.isArray(booksResponse)).toBe(true);
    expect(booksResponse.length).toBeGreaterThan(0);
  });

  test('Schema do array completo é válido (AJV)', () => {
    const { valid, errors } = assertBooksArraySchema(booksResponse);
    if (!valid) console.error('Schema errors:', errors);
    expect(valid).toBe(true);
  });

  test('Todos os objetos possuem os 6 campos obrigatórios', () => {
    const required = ['id','title','description','pageCount','excerpt','publishDate'];
    booksResponse.forEach((book, i) => {
      required.forEach(f => expect(book, `book[${i}] campo '${f}'`).toHaveProperty(f));
    });
  });

  test('Campo id é integer em todos os objetos', () => {
    booksResponse.forEach((book, i) => {
      expect(typeof book.id, `book[${i}].id type`).toBe('number');
      expect(Number.isInteger(book.id), `book[${i}].id integer`).toBe(true);
    });
  });

  test('Campo pageCount é integer não-negativo', () => {
    booksResponse.forEach((book, i) => {
      expect(typeof book.pageCount, `book[${i}].pageCount type`).toBe('number');
      expect(book.pageCount, `book[${i}].pageCount >= 0`).toBeGreaterThanOrEqual(0);
    });
  });

  test('Campo publishDate em formato ISO8601', () => {
    booksResponse.forEach((book, i) => {
      const date = new Date(book.publishDate);
      expect(date.toString(), `book[${i}].publishDate inválido`).not.toBe('Invalid Date');
      expect(book.publishDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });

  // Schema real confirmado: SEM authorId
  test('Nenhum campo não documentado presente (sem authorId)', () => {
    const allowed = ['id','title','description','pageCount','excerpt','publishDate'];
    booksResponse.forEach((book, i) => {
      Object.keys(book).forEach(key => {
        expect(allowed, `book[${i}] campo inesperado: '${key}'`).toContain(key);
      });
      expect(book, `book[${i}] não deve ter authorId`).not.toHaveProperty('authorId');
    });
  });
});

describe('📋 Schema — GET /api/v1/Books/{id} (TC_BOOKS_007) ✅ PASSOU', () => {
  let bookResponse;

  beforeAll(async () => {
    const res = await api.get('/api/v1/Books/1').expect(200);
    bookResponse = res.body;
  });

  test('Schema do objeto individual é válido (AJV)', () => {
    const { valid, errors } = assertBookSchema(bookResponse);
    if (!valid) console.error('Schema errors:', errors);
    expect(valid).toBe(true);
  });

  test('Campo id é integer positivo', () => {
    expect(Number.isInteger(bookResponse.id)).toBe(true);
    expect(bookResponse.id).toBeGreaterThan(0);
  });

  test('Campo title é string não-vazia', () => {
    expect(typeof bookResponse.title).toBe('string');
    expect(bookResponse.title.length).toBeGreaterThan(0);
  });

  test('Campo publishDate em formato ISO8601', () => {
    expect(bookResponse.publishDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    expect(new Date(bookResponse.publishDate).toString()).not.toBe('Invalid Date');
  });

  test('Exatamente 6 campos — sem extras', () => {
    const allowed = ['id','title','description','pageCount','excerpt','publishDate'];
    Object.keys(bookResponse).forEach(key => expect(allowed).toContain(key));
    expect(Object.keys(bookResponse).length).toBe(6);
  });
});

describe('📋 Schema — POST /api/v1/Books (TC_BOOKS_015) ✅ PASSOU', () => {
  test('Schema da resposta de criação é válido', async () => {
    const res = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send(VALID_BOOK_PAYLOAD)
      .expect(200);

    const { valid, errors } = assertBookSchema(res.body);
    if (!valid) console.error('Schema errors:', errors);
    expect(valid).toBe(true);
    expect(typeof res.body.id).toBe('number');
  });
});

describe('📋 Schema — PUT /api/v1/Books/{id} (TC_BOOKS_029) ✅ PASSOU', () => {
  test('Schema da resposta de atualização é válido', async () => {
    const res = await api
      .put('/api/v1/Books/1')
      .set('Content-Type', 'application/json')
      .send({ id: 1, title: 'Schema PUT Test', description: 'desc', pageCount: 250, excerpt: 'exc', publishDate: '2024-03-01T00:00:00' })
      .expect(200);

    const { valid, errors } = assertBookSchema(res.body);
    if (!valid) console.error('Schema errors:', errors);
    expect(valid).toBe(true);
  });
});
