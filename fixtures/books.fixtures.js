const VALID_BOOK_PAYLOAD = {
  id: 0,
  title: 'Clean Code — QA Automation Test',
  description: 'Criado pela suite de automação. A handbook of agile software craftsmanship.',
  pageCount: 431,
  excerpt: 'Chapter 1: Bad code. We have all looked at the mess we just made.',
  publishDate: '2008-08-01T00:00:00',
};

const UPDATED_BOOK_PAYLOAD = {
  id: 0,
  title: 'Clean Code — ATUALIZADO por QA Test',
  description: 'Livro atualizado pela suite de automação E2E.',
  pageCount: 500,
  excerpt: 'Updated excerpt by QA automation.',
  publishDate: '2024-06-01T00:00:00',
};

// Payloads inválidos — resultados confirmados via Postman
const INVALID_PAYLOADS = {
  // BUG-002: aceito com 200 (deveria ser 400/422)
  emptyBody: {},
  // BUG-001: aceito com 200 (deveria ser 400/422)
  missingTitle: { description: 'Sem título', pageCount: 100, excerpt: 'exc', publishDate: '2024-01-01T00:00:00' },
  // BUG-003: aceito com 200 (deveria ser 400)
  negativePageCount: { id: 0, title: 'Boundary Test', description: 'desc', pageCount: -1, excerpt: 'exc', publishDate: '2024-01-01T00:00:00' },
  // BUG-010: aceito com 200 (deveria ser 400/422)
  emptyTitle: { id: 0, title: '', description: 'desc', pageCount: 100, excerpt: 'exc', publishDate: '2024-01-01T00:00:00' },
  // PASSOU — rejeitado com 400 corretamente
  invalidDate: { id: 0, title: 'Bad Date', description: 'desc', pageCount: 100, excerpt: 'exc', publishDate: 'nao-e-data' },
  // PASSOU — rejeitado com 400 corretamente (BUG-006 encerrado)
  pageCountAsString: { id: 0, title: 'Type Test', description: 'desc', pageCount: 'duzentas', excerpt: 'exc', publishDate: '2024-01-01T00:00:00' },
};

const SECURITY_PAYLOADS = {
  // PASSOU — tratado como string literal, sem execução SQL
  sqlInjectionTitle: { id: 0, title: "'; DROP TABLE Books; --", description: 'SQL Injection', pageCount: 1, excerpt: 'sec', publishDate: '2024-01-01T00:00:00' },
  // PASSOU — string refletida sem execução server-side; risco de XSS Stored no front-end
  xssTitle: { id: 0, title: "<script>alert('XSS')</script>", description: 'XSS test', pageCount: 1, excerpt: 'sec', publishDate: '2024-01-01T00:00:00' },
  oversizedTitle: { id: 0, title: 'A'.repeat(10000), description: 'Oversized', pageCount: 1, excerpt: 'sec', publishDate: '2024-01-01T00:00:00' },
};

// IDs de borda — comportamentos confirmados via Postman
const BOUNDARY_IDS = {
  zero:        0,        // → 404 Not Found (confirmado)
  negative:    -1,       // → 404 Not Found (confirmado)
  intMax:      2147483647, // → 404 Not Found (não 502 — comportamento intermitente descartado)
  nonExistent: 999999,   // → 404 Not Found para GET; 200 para DELETE (BUG-009)
};

module.exports = {
  VALID_BOOK_PAYLOAD,
  UPDATED_BOOK_PAYLOAD,
  INVALID_PAYLOADS,
  SECURITY_PAYLOADS,
  BOUNDARY_IDS,
};
