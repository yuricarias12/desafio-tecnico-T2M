# 📚 Biblioteca Digital — Books API Test Suite

> Suite de automação de testes para a Controller Books da API Biblioteca Digital.  
> **Framework:** Supertest + Jest | **Relatórios:** jest-junit (JUnit XML) | **Validação:** AJV (JSON Schema)

---

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Executando os Testes](#executando-os-testes)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Casos de Teste Cobertos](#casos-de-teste-cobertos)
- [Interpretando os Resultados](#interpretando-os-resultados)
- [Adicionando Novos Testes](#adicionando-novos-testes)
- [Pipeline CI/CD](#pipeline-cicd)
- [Bugs Conhecidos (FakeRestAPI)](#bugs-conhecidos-fakerestapi)

---

## Visão Geral

| Item              | Detalhe                                          |
|-------------------|--------------------------------------------------|
| API Base URL      | https://fakerestapi.azurewebsites.net            |
| Swagger           | https://fakerestapi.azurewebsites.net/index.html |
| Controller alvo   | Books (`/api/v1/Books`)                          |
| Framework         | Supertest + Jest                                 |
| Linguagem         | JavaScript (Node.js 18+)                         |
| Relatórios        | Console, JUnit XML (`./junit-results/junit.xml`) |
| Schema Validation | AJV v8 + ajv-formats                            |

---

## Pré-requisitos

| Dependência | Versão Mínima | Como verificar          |
|-------------|---------------|-------------------------|
| Node.js     | 18.x LTS      | `node --version`        |
| npm         | 9.x           | `npm --version`         |
| Git         | 2.x           | `git --version`         |

---

## Instalação

```bash
# 1. Clonar o repositório
git clone <url-do-repositorio>
cd biblioteca-digital-qa

# 2. Instalar dependências
npm install

# 3. Configurar variáveis de ambiente
cp .env.example .env
# Edite o .env com os valores corretos para seu ambiente
```

---

## Variáveis de Ambiente

Arquivo: `.env` (criado a partir do `.env.example`)

| Variável     | Padrão                                    | Descrição                              |
|--------------|-------------------------------------------|----------------------------------------|
| `BASE_URL`   | `https://fakerestapi.azurewebsites.net`   | URL base da API                        |
| `REPORT_DIR` | `./allure-results`                        | Diretório de saída dos relatórios      |
| `CI`         | `false`                                   | Defina `true` em pipelines de CI       |

**Exemplo de `.env` para staging:**
```env
BASE_URL=https://staging.biblioteca-api.com
CI=true
```

---

## Executando os Testes

```bash
# Todos os testes (sequencial — recomendado para E2E com estado compartilhado)
npm test

# Suites específicas
npm run test:e2e          # Fluxo E2E completo + testes funcionais GET
npm run test:schema       # Validação de contrato/schema (AJV)
npm run test:negative     # Cenários negativos + segurança básica
npm run test:integration  # Testes de integração entre módulos

# Com relatório de cobertura
npm run test:coverage

# Modo watch (desenvolvimento local)
npm run test:watch
```

### Resultado esperado no console

```
PASS tests/schema/books.schema.test.js
  📋 Schema — GET /api/v1/Books (TC_BOOKS_002)
    ✓ Response body é um array (183ms)
    ✓ Array contém pelo menos um elemento
    ✓ Schema do array completo é válido (AJV)
    ...

PASS tests/e2e/books.e2e.test.js
  📚 E2E — Books CRUD Flow (TC_BOOKS_035)
    ✓ STEP 1 — POST: Criar livro com payload válido (312ms)
    ✓ STEP 2 — GET: Verificar dados do livro criado (198ms)
    ✓ STEP 3 — PUT: Atualizar título e pageCount (221ms)
    ✓ STEP 4 — GET: Confirmar dados atualizados (190ms)
    ✓ STEP 5 — DELETE: Deletar livro (185ms)
    ✓ STEP 6 — GET: Verificar HTTP 404 após deleção (188ms)
    ✓ STEP 7 — DELETE: Segunda deleção retorna 404 (idempotência) (192ms)
```

---

## Estrutura de Pastas

```
biblioteca-digital-qa/
├── tests/
│   ├── e2e/
│   │   └── books.e2e.test.js          # Fluxo CRUD completo + testes GET funcionais
│   ├── schema/
│   │   └── books.schema.test.js       # Validação AJV em todos os endpoints
│   ├── negative/
│   │   └── books.negative.test.js     # IDs inválidos, payloads ruins, segurança
│   └── integration/
│       └── books.integration.test.js  # Books×Authors, Books×CoverPhotos
├── helpers/
│   ├── api.client.js                  # Cliente Supertest com baseUrl configurada
│   └── schema.validator.js            # Instância AJV + schemas + funções de validação
├── fixtures/
│   └── books.fixtures.js              # Payloads estáticos: válidos, inválidos, segurança
├── junit-results/                     # JUnit XML gerado após execução (CI/CD)
├── coverage/                          # Relatório de cobertura (npm run test:coverage)
├── .env                               # Variáveis de ambiente (não commitado)
├── .env.example                       # Template de variáveis de ambiente
├── package.json
└── README.md
```

---

## Casos de Teste Cobertos

| ID            | Descrição                               | Tipo        | Prioridade |
|---------------|-----------------------------------------|-------------|------------|
| TC_BOOKS_035  | Fluxo E2E CRUD completo (7 steps)       | E2E         | Alta       |
| TC_BOOKS_001  | GET /Books — 200 + array JSON           | Funcional   | Alta       |
| TC_BOOKS_002  | GET /Books — Schema AJV completo        | Contrato    | Alta       |
| TC_BOOKS_003  | GET /Books — Content-Type JSON          | Funcional   | Média      |
| TC_BOOKS_004  | GET /Books — Performance P95            | Performance | Média      |
| TC_BOOKS_006  | GET /Books/1 — 200 + objeto válido      | Funcional   | Alta       |
| TC_BOOKS_007  | GET /Books/{id} — Schema individual     | Contrato    | Alta       |
| TC_BOOKS_008  | GET /Books/999999 — 404                 | Negativo    | Alta       |
| TC_BOOKS_009  | GET /Books/abc — 4xx ID string          | Negativo    | Média      |
| TC_BOOKS_010  | GET /Books/0 — borda inferior           | Borda       | Média      |
| TC_BOOKS_011  | GET /Books/-1 — ID negativo             | Borda       | Média      |
| TC_BOOKS_013  | GET /Books/INT_MAX — sem overflow       | Borda       | Baixa      |
| TC_BOOKS_015  | POST /Books — schema da criação         | Contrato    | Alta       |
| TC_BOOKS_017  | POST sem title — 400/422                | Negativo    | Alta       |
| TC_BOOKS_018  | POST body vazio {} — 400/422            | Negativo    | Alta       |
| TC_BOOKS_019  | POST pageCount negativo                 | Borda       | Média      |
| TC_BOOKS_020  | POST title vazio                        | Borda       | Média      |
| TC_BOOKS_021  | POST publishDate inválida               | Negativo    | Média      |
| TC_BOOKS_022  | POST pageCount como string              | Negativo    | Média      |
| TC_BOOKS_025  | POST Content-Type incorreto — 415/400   | Negativo    | Média      |
| TC_BOOKS_029  | PUT /Books/{id} — schema atualização    | Contrato    | Alta       |
| TC_BOOKS_036  | DELETE /Books/999999 — 404              | Negativo    | Alta       |
| TC_BOOKS_037  | DELETE idempotência (2ª deleção → 404)  | Funcional   | Média      |
| SEC-01        | SQL Injection via campo title           | Segurança   | Alta       |
| SEC-02        | XSS via campo title                     | Segurança   | Alta       |
| SEC-03        | Oversized payload (10k chars)           | Segurança   | Média      |
| SEC-04        | Sem stack trace em erros 4xx            | Segurança   | Alta       |
| INT-01        | Books × Authors: authorId válido        | Integração  | Alta       |
| INT-02        | Books × Authors: authorId inexistente   | Integração  | Alta       |
| INT-03        | Books × CoverPhotos: pós-DELETE         | Integração  | Alta       |
| INT-05        | Consistência de dados CRUD              | Integração  | Alta       |

---

## Interpretando os Resultados

### Símbolos no console

| Símbolo | Significado                                    |
|---------|------------------------------------------------|
| `✅`    | Teste passou conforme esperado                 |
| `❌`    | Teste falhou — investigar                      |
| `⚠️`   | Comportamento inesperado documentado (bug)     |
| `BUG-X` | Referência a bug documentado no plano de testes|

### Avisos de bugs da FakeRestAPI

Os testes de negativos emitem avisos (`console.warn`) quando a FakeRestAPI exibe comportamento
permissivo que seria incorreto em produção. Isso é intencional — o teste documenta o bug
sem falhar a suíte, permitindo que a CI continue enquanto o time está ciente do problema.

**Bugs documentados:**

| ID      | Endpoint      | Problema                                          | Severidade |
|---------|---------------|---------------------------------------------------|------------|
| BUG-001 | POST /Books   | Aceita POST sem campo `title` obrigatório         | Alto       |
| BUG-002 | POST /Books   | Aceita body completamente vazio `{}`              | Alto       |
| BUG-003 | POST /Books   | Aceita `pageCount` negativo sem validação         | Médio      |
| BUG-004 | POST /Books   | Aceita `authorId` inexistente (FK órfã)           | Alto       |
| BUG-005 | DELETE /Books | Não remove `CoverPhoto` associada (registro órfão)| Crítico    |
| BUG-006 | POST /Books   | Aceita `pageCount` como string (tipo incorreto)   | Médio      |

### Relatório JUnit XML

Após execução, o arquivo `./junit-results/junit.xml` é gerado automaticamente.
Pode ser importado em Jenkins, GitHub Actions, GitLab CI, Jira XRAY, etc.

---

## Adicionando Novos Testes

### 1. Escolha a pasta correta

| Tipo de teste    | Pasta                      |
|------------------|----------------------------|
| E2E / Funcional  | `tests/e2e/`               |
| Contrato/Schema  | `tests/schema/`            |
| Negativos        | `tests/negative/`          |
| Integração       | `tests/integration/`       |

### 2. Use o template padrão

```javascript
const api = require('../../helpers/api.client');
const { assertBookSchema } = require('../../helpers/schema.validator');

describe('🆕 [Módulo] — [Tipo de Teste]', () => {
  test('TC_BOOKS_XXX — [Descrição clara do cenário]', async () => {
    // ── Arrange ─────────────────────────────────────────────────────────────
    const payload = { ... };

    // ── Act ──────────────────────────────────────────────────────────────────
    const res = await api
      .post('/api/v1/Books')
      .set('Content-Type', 'application/json')
      .send(payload);

    // ── Assert ───────────────────────────────────────────────────────────────
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id');
  });
});
```

### 3. Checklist antes do PR

- [ ] Teste usa `api.client.js` (não chamada HTTP direta)
- [ ] Nomenclatura: `describe` com emoji + módulo + tipo; `test` com ID do TC
- [ ] Arrange / Act / Assert separados
- [ ] Executou localmente sem erros: `npm test`
- [ ] Adicionou fixture em `fixtures/` se dados novos foram criados
- [ ] Aprovado por ≥ 1 QA no code review

---

## Pipeline CI/CD

### GitHub Actions

```yaml
# .github/workflows/api-tests.yml
name: Books API — Automated Tests
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 6 * * 1-5'   # Segunda a sexta às 06h UTC

jobs:
  api-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run test suite
        run: npm test
        env:
          BASE_URL: ${{ secrets.API_BASE_URL }}
          CI: true

      - name: Upload JUnit results
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: junit-results
          path: junit-results/junit.xml

      - name: Publish test results
        uses: dorny/test-reporter@v1
        if: always()
        with:
          name: 'API Test Results'
          path: 'junit-results/junit.xml'
          reporter: 'jest-junit'
```

### Gates de qualidade recomendados

| Gate                    | Threshold         | Ação se falhar   |
|-------------------------|-------------------|------------------|
| Taxa de aprovação geral | ≥ 90%             | Bloquear PR      |
| Taxa de aprovação Alta  | ≥ 95%             | Bloquear PR      |
| Falsos positivos        | < 5%              | Alerta + revisão |
| Tempo máximo de suite   | < 5 minutos       | Alerta           |

---

## Bugs Conhecidos (FakeRestAPI)

A FakeRestAPI é uma API pública de demonstração sem validação de dados real.
Os bugs listados abaixo são comportamentos incorretos documentados pela suite de testes.
**Em uma API de produção, todos estes cenários devem retornar 400 ou 422.**

Consulte a aba **🐛 Registro de Bugs** na planilha `Plano_Testes_Books_API.xlsx` para
o registro completo com severidade, impacto e status de cada bug.

---

*Desenvolvido por: QA Pleno — Desafio Técnico — API Biblioteca Digital*  
*Referência: https://fakerestapi.azurewebsites.net*
