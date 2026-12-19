import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';

const jwtSecret = 'test-secret-that-is-long-enough-for-jwt-signing';
let server;
let baseUrl;
let students;

const createStudentStore = () => {
  const records = new Map();
  const query = (student) => ({
    select: () => Promise.resolve(student),
    then: (resolve, reject) => Promise.resolve(student).then(resolve, reject),
  });

  return {
    records,
    findOne({ email }) {
      return query(records.get(email) || null);
    },
    async create(student) {
      if (records.has(student.email)) {
        const error = new Error('Duplicate email');
        error.code = 11000;
        throw error;
      }
      const savedStudent = {
        ...student,
        sessionVersion: 0,
        _id: String(records.size + 1),
        async save() {
          records.set(this.email, this);
        },
      };
      records.set(savedStudent.email, savedStudent);
      return savedStudent;
    },
    findById(id) {
      return query([...records.values()].find((student) => student._id === id) || null);
    },
  };
};

beforeEach(async () => {
  students = createStudentStore();
  server = createApp({ studentModel: students, jwtSecret }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

const postJson = (path, body, headers = {}) =>
  fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

test('registers a student with a normalized email and a bcrypt hash only', async () => {
  const response = await postJson('/api/auth/register', {
    name: '  Sam Student  ',
    email: 'SAM@EXAMPLE.COM',
    password: 'secure-password',
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.student.name, 'Sam Student');
  assert.equal(body.student.email, 'sam@example.com');
  assert.equal('password' in body.student, false);
  assert.equal('passwordHash' in body.student, false);
  const savedStudent = students.records.get('sam@example.com');
  assert.notEqual(savedStudent.passwordHash, 'secure-password');
  assert.equal(await bcrypt.compare('secure-password', savedStudent.passwordHash), true);
});

test('rejects invalid registration data and duplicate emails', async () => {
  const emptyPayload = await postJson('/api/auth/register', null);
  assert.equal(emptyPayload.status, 400);

  const invalid = await postJson('/api/auth/register', {
    name: 'Sam',
    email: 'not-an-email',
    password: 'short',
  });
  assert.equal(invalid.status, 400);
  assert.match((await invalid.json()).message, /valid email/i);

  await postJson('/api/auth/register', {
    name: 'Sam',
    email: 'sam@example.com',
    password: 'secure-password',
  });
  const duplicate = await postJson('/api/auth/register', {
    name: 'Another Sam',
    email: 'SAM@example.com',
    password: 'secure-password',
  });
  assert.equal(duplicate.status, 409);
  assert.match((await duplicate.json()).message, /already exists/i);

  const malformedJson = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{',
  });
  assert.equal(malformedJson.status, 400);
  assert.equal((await malformedJson.json()).message, 'Request body must be valid JSON.');
});

test('authenticates valid credentials, returns the student, and rejects invalid credentials', async () => {
  await postJson('/api/auth/register', {
    name: 'Sam Student',
    email: 'sam@example.com',
    password: 'secure-password',
  });

  const invalidLogin = await postJson('/api/auth/login', {
    email: 'sam@example.com',
    password: 'wrong-password',
  });
  assert.equal(invalidLogin.status, 401);
  const missingStudentLogin = await postJson('/api/auth/login', {
    email: 'missing@example.com',
    password: 'wrong-password',
  });
  assert.equal(missingStudentLogin.status, invalidLogin.status);
  assert.equal((await missingStudentLogin.json()).message, 'Email or password is incorrect.');

  const login = await postJson('/api/auth/login', {
    email: 'SAM@example.com',
    password: 'secure-password',
  });
  const body = await login.json();
  const cookie = login.headers.get('set-cookie');

  assert.equal(login.status, 200);
  assert.equal(body.student.email, 'sam@example.com');
  assert.equal('token' in body, false);
  assert.match(cookie, /HttpOnly/i);

  const sessionCookie = cookie.split(';')[0];
  const profile = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { cookie: sessionCookie },
  });
  assert.equal(profile.status, 200);
  assert.equal((await profile.json()).student.id, body.student.id);

  const logout = await postJson('/api/auth/logout', {}, { cookie: sessionCookie });
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get('set-cookie'), /Expires=Thu, 01 Jan 1970/i);

  const revokedProfile = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { cookie: sessionCookie },
  });
  assert.equal(revokedProfile.status, 401);
});

test('requires a valid session to read the current student', async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(response.status, 401);
});

test('limits repeated registration and login attempts', async () => {
  const attempts = await Promise.all(
    Array.from({ length: 11 }, () =>
      postJson('/api/auth/login', { email: 'unknown@example.com', password: 'bad-password' })
    )
  );
  assert.equal(attempts.filter((response) => response.status === 429).length, 1);
});
