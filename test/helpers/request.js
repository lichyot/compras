const supertest = require('supertest');

// Cliente HTTP apontando para a URL definida no .env
module.exports = () => supertest(process.env.BASE_URL);
