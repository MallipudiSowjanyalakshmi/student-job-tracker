import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';

const jwtSecret = 'test-secret-that-is-long-enough-for-jwt-signing';
const studentIds = {
  first: '111111111111111111111111',
  second: '222222222222222222222222',
};
let server;
let baseUrl;
let students;
let applications;

const createStudentStore = () => {
  const records = new Map(
    Object.values(studentIds).map((id) => [
      id,
      { _id: id, name: 'Test Student', email: `${id}@example.test`, sessionVersion: 0 },
    ])
  );
  return {
    findById(id) {
      return { select: () => Promise.resolve(records.get(String(id)) || null) };
    },
  };
};

const createApplicationStore = () => {
  const records = new Map();
  let nextId = 1;
  const matches = (application, query) => {
    if (query._id && application._id !== String(query._id)) return false;
    if (query.student && application.student !== String(query.student)) return false;
    if (query.status && application.status !== query.status) return false;
    if (
      query.$or &&
      !query.$or.some((condition) =>
        Object.entries(condition).some(([field, matcher]) => matcher.test(application[field]))
      )
    ) {
      return false;
    }
    return true;
  };

  return {
    records,
    async create(data) {
      const application = {
        ...data,
        _id: String(nextId++).padStart(24, '0'),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      records.set(application._id, application);
      return application;
    },
    find(query) {
      const results = [...records.values()].filter((item) => matches(item, query));
      return { sort: async () => results };
    },
    async findOne(query) {
      return [...records.values()].find((item) => matches(item, query)) || null;
    },
    async findOneAndUpdate(query, update) {
      const application = [...records.values()].find((item) => matches(item, query));
      if (!application) return null;
      Object.assign(application, update.$set, { updatedAt: new Date() });
      return application;
    },
    async findOneAndDelete(query) {
      const application = [...records.values()].find((item) => matches(item, query));
      if (!application) return null;
      records.delete(application._id);
      return application;
    },
    async countDocuments(query) {
      return [...records.values()].filter((item) => matches(item, query)).length;
    },
  };
};

const authCookie = (studentId) =>
  `trackwise_token=${jwt.sign({ sv: 0 }, jwtSecret, { subject: studentId, expiresIn: '1d' })}`;

const request = (path, studentId, options = {}) =>
  fetch(`${baseUrl}/api/applications${path}`, {
    ...options,
    headers: {
      cookie: authCookie(studentId),
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...options.headers,
    },
  });

beforeEach(async () => {
  students = createStudentStore();
  applications = createApplicationStore();
  server = createApp({ studentModel: students, applicationModel: applications, jwtSecret }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

const validApplication = (overrides = {}) => ({
  company: 'Northstar Labs',
  role: 'Product Designer',
  location: 'Remote',
  applicationDate: '2026-12-01',
  salary: 95000,
  jobLink: 'https://jobs.example.test/role',
  status: 'Applied',
  notes: 'Follow up next week',
  ...overrides,
});

const postApplication = (studentId, body) =>
  request('/', studentId, { method: 'POST', body: JSON.stringify(body) });

test('creates, lists, views, edits, and deletes only the authenticated student applications', async () => {
  const created = await postApplication(studentIds.first, validApplication());
  const createdBody = await created.json();
  assert.equal(created.status, 201);
  assert.equal(createdBody.application.student, studentIds.first);

  const otherCreated = await postApplication(
    studentIds.second,
    validApplication({ company: 'Other Student Co', role: 'Intern', status: 'Rejected' })
  );
  const otherApplication = (await otherCreated.json()).application;

  const list = await request('/', studentIds.first);
  const listBody = await list.json();
  assert.equal(list.status, 200);
  assert.equal(listBody.applications.length, 1);

  const detail = await request(`/${createdBody.application._id}`, studentIds.first);
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).application.company, 'Northstar Labs');

  const edit = await request(`/${createdBody.application._id}`, studentIds.first, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'Interview', company: 'Northstar Design' }),
  });
  assert.equal(edit.status, 200);
  assert.equal((await edit.json()).application.status, 'Interview');

  const deniedRead = await request(`/${otherApplication._id}`, studentIds.first);
  const deniedEdit = await request(`/${otherApplication._id}`, studentIds.first, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'Selected' }),
  });
  const deniedDelete = await request(`/${otherApplication._id}`, studentIds.first, {
    method: 'DELETE',
  });
  assert.equal(deniedRead.status, 404);
  assert.equal(deniedEdit.status, 404);
  assert.equal(deniedDelete.status, 404);

  const remove = await request(`/${createdBody.application._id}`, studentIds.first, {
    method: 'DELETE',
  });
  assert.equal(remove.status, 200);
  assert.equal(applications.records.has(createdBody.application._id), false);
});

test('searches company and role, filters status, and returns student-scoped statistics', async () => {
  await postApplication(studentIds.first, validApplication());
  await postApplication(
    studentIds.first,
    validApplication({ company: 'Orbit Studio', role: 'UX Intern', status: 'Interview' })
  );
  await postApplication(
    studentIds.first,
    validApplication({ company: 'Greenfield', role: 'Engineer', status: 'Selected' })
  );
  await postApplication(
    studentIds.second,
    validApplication({ company: 'Northstar Other', role: 'Designer', status: 'Rejected' })
  );

  const companySearch = await request('/?search=orbit', studentIds.first);
  assert.equal((await companySearch.json()).applications.length, 1);
  const roleSearch = await request('/?search=engineer', studentIds.first);
  assert.equal((await roleSearch.json()).applications[0].company, 'Greenfield');
  const filter = await request('/?status=Interview', studentIds.first);
  assert.equal((await filter.json()).applications.length, 1);

  const statsResponse = await request('/stats', studentIds.first);
  const { stats } = await statsResponse.json();
  assert.deepEqual(stats, { total: 3, interviews: 1, selected: 1, rejected: 0 });

  const invalidFilter = await request('/?status=Unknown', studentIds.first);
  assert.equal(invalidFilter.status, 400);
});

test('validates application inputs and requires authentication', async () => {
  const invalid = await postApplication(studentIds.first, validApplication({ salary: -1 }));
  assert.equal(invalid.status, 400);
  const invalidSalaryType = await postApplication(studentIds.first, validApplication({ salary: true }));
  assert.equal(invalidSalaryType.status, 400);

  const unauthorized = await fetch(`${baseUrl}/api/applications/`);
  assert.equal(unauthorized.status, 401);
});
