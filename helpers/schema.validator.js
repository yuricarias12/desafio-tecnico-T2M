/**
 * Schema Validator — instância AJV com schemas da API Books.
 */
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

const bookSchema = {
  type: 'object',
  required: ['id', 'title', 'description', 'pageCount', 'excerpt', 'publishDate'],
  properties: {
    id:          { type: 'integer', minimum: 0 },
    title:       { type: 'string' },
    description: { type: 'string' },
    pageCount:   { type: 'integer', minimum: 0 },
    excerpt:     { type: 'string' },
    publishDate: { type: 'string', format: 'date-time' },
  },
  additionalProperties: false,
};

const booksArraySchema = { type: 'array', items: bookSchema };
const validateBook       = ajv.compile(bookSchema);
const validateBooksArray = ajv.compile(booksArraySchema);

function assertBookSchema(data) {
  const valid = validateBook(data);
  const errors = valid ? [] : (validateBook.errors || []).map(e => `${e.instancePath} ${e.message}`);
  return { valid, errors };
}

function assertBooksArraySchema(data) {
  const valid = validateBooksArray(data);
  const errors = valid ? [] : (validateBooksArray.errors || []).map(e => `${e.instancePath} ${e.message}`);
  return { valid, errors };
}

module.exports = { assertBookSchema, assertBooksArraySchema, bookSchema };
