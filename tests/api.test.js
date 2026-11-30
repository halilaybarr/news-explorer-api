const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const User = require('../models/user');
const Article = require('../models/article');

let mongoServer;

const validArticle = {
  keyword: 'technology',
  title: 'Clean Energy Breakthrough',
  text: 'Scientists unveiled a next-generation solid-state battery.',
  date: '2026-10-15T14:30:00Z',
  source: 'Tech Daily',
  link: 'https://example.com/articles/clean-energy',
  image: 'https://example.com/images/clean-energy.jpg',
};

const signupAndSignin = async (email, password = 'Password123!', name = 'Test User') => {
  await request(app).post('/signup').send({ email, password, name }).expect(201);
  const res = await request(app).post('/signin').send({ email, password }).expect(200);
  return res.body.token;
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 60000);

afterEach(async () => {
  await Promise.all([User.deleteMany({}), Article.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('System & Documentation endpoints', () => {
  it('GET /health returns ok and connected DB status', async () => {
    const res = await request(app).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('connected');
    expect(typeof res.body.uptime).toBe('number');
    expect(res.body.timestamp).toBeDefined();
  });

  it('GET /docs.json serves valid OpenAPI 3 spec', async () => {
    const res = await request(app).get('/docs.json').expect(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.info.title).toBe('News Explorer API');
    expect(res.body.paths['/articles']).toBeDefined();
  });

  it('GET /docs/ serves Swagger UI HTML', async () => {
    const res = await request(app).get('/docs/').expect(200);
    expect(res.text).toContain('News Explorer API Docs');
    expect(res.text).toContain('id="swagger-ui"');
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/non-existent-route').expect(404);
    expect(res.body.message).toBe('Requested resource not found');
  });

  it('returns 400 for malformed JSON payloads', async () => {
    const res = await request(app)
      .post('/signin')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken-json"')
      .expect(400);

    expect(res.body.message).toBe('Invalid JSON payload');
  });
});

describe('Authentication & User endpoints', () => {
  it('POST /signup registers a user, normalizes email, and omits password', async () => {
    const res = await request(app)
      .post('/signup')
      .send({
        email: '  Alice@Example.COM ',
        password: 'Password123!',
        name: 'Alice',
      })
      .expect(201);

    expect(res.body._id).toBeDefined();
    expect(res.body.email).toBe('alice@example.com');
    expect(res.body.name).toBe('Alice');
    expect(res.body.password).toBeUndefined();
  });

  it('POST /signup returns 409 for duplicate email regardless of casing', async () => {
    await request(app)
      .post('/signup')
      .send({ email: 'dup@example.com', password: 'Password123!', name: 'User One' })
      .expect(201);

    const res = await request(app)
      .post('/signup')
      .send({ email: 'DUP@example.com', password: 'Password123!', name: 'User Two' })
      .expect(409);

    expect(res.body.message).toBe('User with this email already exists');
  });

  it('POST /signup rejects weak passwords and invalid emails with 400', async () => {
    await request(app)
      .post('/signup')
      .send({ email: 'not-an-email', password: 'short', name: 'A' })
      .expect(400);
  });

  it('POST /signin authenticates case-insensitively and returns a JWT', async () => {
    await request(app)
      .post('/signup')
      .send({ email: 'reader@example.com', password: 'Password123!', name: 'Reader' })
      .expect(201);

    const res = await request(app)
      .post('/signin')
      .send({ email: 'READER@example.com', password: 'Password123!' })
      .expect(200);

    expect(typeof res.body.token).toBe('string');
    expect(res.body.token.split('.')).toHaveLength(3);
  });

  it('POST /signin returns 401 on wrong password or unknown email', async () => {
    await request(app)
      .post('/signup')
      .send({ email: 'reader@example.com', password: 'Password123!', name: 'Reader' })
      .expect(201);

    await request(app)
      .post('/signin')
      .send({ email: 'reader@example.com', password: 'WrongPassword!' })
      .expect(401);

    await request(app)
      .post('/signin')
      .send({ email: 'nobody@example.com', password: 'Password123!' })
      .expect(401);
  });

  it('GET /users/me returns current user when authenticated and 401 otherwise', async () => {
    await request(app).get('/users/me').expect(401);
    await request(app)
      .get('/users/me')
      .set('Authorization', 'Bearer invalid.jwt.token')
      .expect(401);

    const token = await signupAndSignin('me@example.com', 'Password123!', 'Halil');
    const res = await request(app)
      .get('/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.email).toBe('me@example.com');
    expect(res.body.name).toBe('Halil');
    expect(res.body._id).toBeDefined();
  });
});

describe('Articles CRUD & Authorization', () => {
  it('saves, lists, filters, and deletes articles for the owning user', async () => {
    const token = await signupAndSignin('owner@example.com');

    const created1 = await request(app)
      .post('/articles')
      .set('Authorization', `Bearer ${token}`)
      .send(validArticle)
      .expect(201);

    expect(created1.body.title).toBe(validArticle.title);
    expect(created1.body.createdAt).toBeDefined();

    await request(app)
      .post('/articles')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validArticle, keyword: 'science', title: 'Mars Mission Update' })
      .expect(201);

    const listRes = await request(app)
      .get('/articles')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(listRes.body).toHaveLength(2);
    expect(listRes.body[0].title).toBe('Mars Mission Update');

    const filteredRes = await request(app)
      .get('/articles?keyword=technology')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(filteredRes.body).toHaveLength(1);
    expect(filteredRes.body[0].keyword).toBe('technology');

    const deleteRes = await request(app)
      .delete(`/articles/${created1.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(deleteRes.body.message).toBe('Article deleted');
  });

  it('rejects non-HTTP(S) URLs and missing protocols with 400', async () => {
    const token = await signupAndSignin('urls@example.com');

    await request(app)
      .post('/articles')
      .set('Authorization', `Bearer ${token}`)
      // eslint-disable-next-line no-script-url
      .send({ ...validArticle, link: 'javascript:alert(1)' })
      .expect(400);

    await request(app)
      .post('/articles')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validArticle, image: 'example.com/no-protocol.jpg' })
      .expect(400);
  });

  it('prevents deleting another user’s article (403) and handles missing/invalid IDs', async () => {
    const ownerToken = await signupAndSignin('user1@example.com');
    const otherToken = await signupAndSignin('user2@example.com');

    const created = await request(app)
      .post('/articles')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(validArticle)
      .expect(201);

    // Other user cannot see or delete owner's article
    const otherList = await request(app)
      .get('/articles')
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(200);
    expect(otherList.body).toHaveLength(0);

    await request(app)
      .delete(`/articles/${created.body._id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(403);

    // Non-existent valid ObjectId -> 404
    const fakeId = new mongoose.Types.ObjectId().toString();
    await request(app)
      .delete(`/articles/${fakeId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(404);

    // Malformed ObjectId -> 400
    await request(app)
      .delete('/articles/not-a-valid-id')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(400);
  });
});

describe('Environment validation', () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.resetModules();
  });

  it('fails fast in production when JWT_SECRET or MONGODB_URI is missing', () => {
    jest.resetModules();
    process.env = {
      ...originalEnv,
      NODE_ENV: 'production',
      JWT_SECRET: '',
      MONGODB_URI: '',
    };

    // eslint-disable-next-line global-require
    const { validateEnv } = require('../utils/config');
    expect(() => validateEnv()).toThrow(/Missing or insecure required production/);
  });
});
