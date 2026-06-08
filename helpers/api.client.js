require('dotenv').config();
const supertest = require('supertest');
const BASE_URL = process.env.BASE_URL || 'https://fakerestapi.azurewebsites.net';
const api = supertest(BASE_URL);
module.exports = api;
module.exports.BASE_URL = BASE_URL;
