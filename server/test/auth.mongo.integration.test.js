import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import Student from '../src/models/Student.js';

dotenv.config();

let server;
let studentEmail;
let connected = false;

after(async () => {
  try {
    if (studentEmail && connected) {
      await Student.deleteOne({ email: studentEmail });
    }
  } finally {
    try {
      if (server) {
        await new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      }
    } finally {
      if (connected) {
        await mongoose.disconnect();
      }
    }
  }
});

const integrationUnavailable = !process.env.MONGODB_URI || !process.env.JWT_SECRET;

test('registers and persists a student through the real MongoDB connection', {
  skip: integrationUnavailable ? 'MONGODB_URI and JWT_SECRET are required for live integration testing.' : false,
}, async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  connected = true;

  const app = createApp();
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));

  studentEmail = `trackwise-registration-${randomUUID()}@example.test`;
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/register`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'http://localhost:5174',
    },
    body: JSON.stringify({
      name: 'Mongo Integration Student',
      email: studentEmail,
      password: 'mongo-integration-password',
    }),
  });
  const body = await response.json();

  assert.equal(response.status, 201, JSON.stringify(body));
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5174');
  assert.equal(response.headers.get('access-control-allow-credentials'), 'true');
  assert.equal(body.student.email, studentEmail);

  const preflight = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/register`, {
    method: 'OPTIONS',
    headers: {
      origin: 'http://localhost:5173',
      'access-control-request-method': 'POST',
      'access-control-request-headers': 'content-type',
    },
  });
  assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://localhost:5173');

  const persistedStudent = await Student.findOne({ email: studentEmail }).select('+passwordHash');
  assert.ok(persistedStudent);
  assert.notEqual(persistedStudent.passwordHash, 'mongo-integration-password');
  assert.equal(await bcrypt.compare('mongo-integration-password', persistedStudent.passwordHash), true);
});
