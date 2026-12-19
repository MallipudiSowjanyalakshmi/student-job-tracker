import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import JobApplication from '../src/models/JobApplication.js';
import Student from '../src/models/Student.js';

dotenv.config();

let server;
let connected = false;
const studentIds = [];

after(async () => {
  try {
    if (connected && studentIds.length) {
      await JobApplication.deleteMany({ student: { $in: studentIds } });
      await Student.deleteMany({ _id: { $in: studentIds } });
    }
  } finally {
    try {
      if (server) {
        await new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      }
    } finally {
      if (connected) await mongoose.disconnect();
    }
  }
});

const integrationUnavailable = !process.env.MONGODB_URI || !process.env.JWT_SECRET;
const makeCookie = (id) =>
  `trackwise_token=${jwt.sign({ sv: 0 }, process.env.JWT_SECRET, { subject: String(id), expiresIn: '1d' })}`;

const validApplication = (overrides = {}) => ({
  company: 'Mongo Integration Company',
  role: 'Integration Tester',
  location: 'Remote',
  applicationDate: '2026-12-01',
  salary: 80000,
  jobLink: 'https://jobs.example.test/integration',
  status: 'Applied',
  notes: 'Temporary integration record',
  ...overrides,
});

test(
  'persists application CRUD, statistics, and ownership boundaries in MongoDB',
  { skip: integrationUnavailable ? 'MONGODB_URI and JWT_SECRET are required for live integration testing.' : false },
  async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    connected = true;

    const suffix = randomUUID();
    const students = await Student.create([
      { name: 'Integration Owner', email: `app-owner-${suffix}@example.test`, passwordHash: 'test-hash' },
      { name: 'Integration Stranger', email: `app-stranger-${suffix}@example.test`, passwordHash: 'test-hash' },
    ]);
    studentIds.push(...students.map((student) => student._id));

    const app = createApp();
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const baseUrl = `http://127.0.0.1:${server.address().port}/api/applications`;
    const call = (path, studentId, options = {}) =>
      fetch(`${baseUrl}${path}`, {
        ...options,
        headers: {
          cookie: makeCookie(studentId),
          ...(options.body ? { 'content-type': 'application/json' } : {}),
        },
      });

    const createdResponse = await call('/', students[0]._id, {
      method: 'POST',
      body: JSON.stringify(validApplication()),
    });
    const createdBody = await createdResponse.json();
    assert.equal(createdResponse.status, 201, JSON.stringify(createdBody));
    const applicationId = createdBody.application._id;

    await call('/', students[0]._id, {
      method: 'POST',
      body: JSON.stringify(validApplication({ company: 'Orbit Mongo', status: 'Interview' })),
    });
    await call('/', students[0]._id, {
      method: 'POST',
      body: JSON.stringify(validApplication({ company: 'Selected Mongo', status: 'Selected' })),
    });
    const anotherOwnerResponse = await call('/', students[1]._id, {
      method: 'POST',
      body: JSON.stringify(validApplication({ company: 'Private Mongo Record', status: 'Rejected' })),
    });
    assert.equal(anotherOwnerResponse.status, 201);

    const listResponse = await call('/', students[0]._id);
    const listBody = await listResponse.json();
    assert.equal(listBody.applications.length, 3);
    assert.ok(listBody.applications.every((application) => String(application.student) === String(students[0]._id)));

    const searchResponse = await call('/?search=orbit', students[0]._id);
    assert.equal((await searchResponse.json()).applications.length, 1);
    const filterResponse = await call('/?status=Interview', students[0]._id);
    assert.equal((await filterResponse.json()).applications.length, 1);

    const statsResponse = await call('/stats', students[0]._id);
    assert.deepEqual((await statsResponse.json()).stats, {
      total: 3,
      interviews: 1,
      selected: 1,
      rejected: 0,
    });

    assert.equal((await call(`/${applicationId}`, students[1]._id)).status, 404);
    assert.equal(
      (
        await call(`/${applicationId}`, students[1]._id, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'Rejected' }),
        })
      ).status,
      404
    );
    assert.equal((await call(`/${applicationId}`, students[1]._id, { method: 'DELETE' })).status, 404);

    const updateResponse = await call(`/${applicationId}`, students[0]._id, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Interview' }),
    });
    assert.equal(updateResponse.status, 200);
    const deleteResponse = await call(`/${applicationId}`, students[0]._id, { method: 'DELETE' });
    assert.equal(deleteResponse.status, 200);
    assert.equal(await JobApplication.exists({ _id: applicationId, student: students[0]._id }), null);
  }
);
