const request = require('supertest');
const app = require('../app');

/**
 * Tests de integración del módulo User
 * Rutas cubiertas (montadas en /api/user):
 *   POST   /signup
 *   POST   /login
 *   GET    /logout
 *   POST   /
 *   GET    /
 *   PUT    /          (protegida: userMiddleware)
 *   DELETE /:email    (protegida: userMiddleware)
 */

// ─────────────────────────────────────────────────────────────
// Configuración y helpers
// ─────────────────────────────────────────────────────────────
const BASE_URL = '/api/user';
const VALID_DOMAIN = 'prospeccioncomercial.com';
const VALID_PASSWORD = 'Password123!';

// Correo único por ejecución para evitar colisiones en PostgreSQL
const uniqueEmail = (prefix = 'test') =>
  `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}@${VALID_DOMAIN}`;

const buildUser = (overrides = {}) => ({
  username: `user_${Math.floor(Math.random() * 100000)}`,
  email: uniqueEmail(),
  password: VALID_PASSWORD,
  ...overrides,
});

const getCookies = (res) => res.headers['set-cookie'] || [];

const hasTokenCookie = (res) =>
  getCookies(res).some((cookie) => cookie.startsWith('token=') && !cookie.startsWith('token=;'));

const hasClearedTokenCookie = (res) =>
  getCookies(res).some((cookie) => cookie.startsWith('token=;'));

// Registra un usuario y devuelve un agent ya autenticado (conserva la cookie)
const signupAndGetAgent = async (overrides = {}) => {
  const user = buildUser(overrides);
  const agent = request.agent(app);
  const res = await agent.post(`${BASE_URL}/signup`).send(user);

  if (res.statusCode !== 201) {
    throw new Error(`Setup fallido: signup devolvió ${res.statusCode} - ${JSON.stringify(res.body)}`);
  }

  // Cookie lista para reenviar en rutas protegidas (independiente de flags como `secure`)
  const tokenCookie = getCookies(res).find((c) => c.startsWith('token='));
  const cookie = tokenCookie ? tokenCookie.split(';')[0] : null;

  return { agent, user, res, cookie };
};

// Registro de usuarios creados para limpiarlos al final (best effort)
const createdUsers = [];

// ─────────────────────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────────────────────
describe('User API', () => {
  afterAll(async () => {
    for (const { email, password } of createdUsers) {
      try {
        const loginRes = await request(app).post(`${BASE_URL}/login`).send({ email, password });
        const tokenCookie = getCookies(loginRes).find((c) => c.startsWith('token='));
        if (!tokenCookie) continue;

        await request(app)
          .delete(`${BASE_URL}/${encodeURIComponent(email)}`)
          .set('Cookie', tokenCookie.split(';')[0]);
      } catch (_) {
        // La limpieza no debe romper la suite
      }
    }
  });

  // ───────────────────────── SIGNUP ─────────────────────────
  describe('POST /signup', () => {
    test('registra un usuario válido y devuelve cookie token', async () => {
      const user = buildUser();

      const res = await request(app).post(`${BASE_URL}/signup`).send(user);

      expect(res.statusCode).toBe(201);
      expect(hasTokenCookie(res)).toBe(true);
      createdUsers.push(user);
    });

    test('no expone la contraseña en la respuesta', async () => {
      const user = buildUser();

      const res = await request(app).post(`${BASE_URL}/signup`).send(user);

      expect(res.statusCode).toBe(201);
      expect(JSON.stringify(res.body)).not.toContain(user.password);
      createdUsers.push(user);
    });

    test('rechaza un correo que no pertenece a @prospeccioncomercial.com (403)', async () => {
      const res = await request(app)
        .post(`${BASE_URL}/signup`)
        .send(buildUser({ email: 'usuario@gmail.com' }));

      expect(res.statusCode).toBe(403);
      expect(hasTokenCookie(res)).toBe(false);
    });

    test('rechaza si faltan campos obligatorios (400)', async () => {
      const res = await request(app)
        .post(`${BASE_URL}/signup`)
        .send({ email: uniqueEmail() });

      expect(res.statusCode).toBe(400);
    });

    test.each([
      ['sin email', { email: undefined }],
      ['sin password', { password: undefined }],
      ['sin username', { username: undefined }],
      ['con email mal formado', { email: 'no-es-un-email' }],
      ['con password vacía', { password: '' }],
    ])('rechaza el registro %s (400/403)', async (_label, overrides) => {
      const res = await request(app)
        .post(`${BASE_URL}/signup`)
        .send(buildUser(overrides));

      expect([400, 403]).toContain(res.statusCode);
      expect(hasTokenCookie(res)).toBe(false);
    });

    test('rechaza un correo ya registrado', async () => {
      const user = buildUser();

      const first = await request(app).post(`${BASE_URL}/signup`).send(user);
      expect(first.statusCode).toBe(201);
      createdUsers.push(user);

      const second = await request(app).post(`${BASE_URL}/signup`).send(user);

      // Según tu controller puede ser 400 o 409
      expect([400, 409]).toContain(second.statusCode);
    });
  });

  // ───────────────────────── LOGIN ─────────────────────────
  describe('POST /login', () => {
    let registered;

    beforeAll(async () => {
      registered = buildUser({ username: 'login_suite' });
      const res = await request(app).post(`${BASE_URL}/signup`).send(registered);
      expect(res.statusCode).toBe(201);
      createdUsers.push(registered);
    });

    test('inicia sesión con credenciales correctas y devuelve cookie token', async () => {
      const res = await request(app)
        .post(`${BASE_URL}/login`)
        .send({ email: registered.email, password: registered.password });

      expect(res.statusCode).toBe(200);
      expect(hasTokenCookie(res)).toBe(true);
    });

    test('rechaza un usuario que no existe (401)', async () => {
      const res = await request(app)
        .post(`${BASE_URL}/login`)
        .send({ email: uniqueEmail('noexiste'), password: VALID_PASSWORD });

      expect(res.statusCode).toBe(401);
      expect(hasTokenCookie(res)).toBe(false);
    });

    test('rechaza una contraseña incorrecta (401)', async () => {
      const res = await request(app)
        .post(`${BASE_URL}/login`)
        .send({ email: registered.email, password: 'Incorrecta999!' });

      expect(res.statusCode).toBe(401);
      expect(hasTokenCookie(res)).toBe(false);
    });

    test('rechaza el login si faltan campos (400)', async () => {
      const res = await request(app)
        .post(`${BASE_URL}/login`)
        .send({ email: registered.email });

      expect(res.statusCode).toBe(400);
    });

    test('usuario inexistente y contraseña incorrecta devuelven el mismo código (no filtra información)', async () => {
      const noUser = await request(app)
        .post(`${BASE_URL}/login`)
        .send({ email: uniqueEmail('fantasma'), password: VALID_PASSWORD });

      const badPass = await request(app)
        .post(`${BASE_URL}/login`)
        .send({ email: registered.email, password: 'Incorrecta999!' });

      expect(noUser.statusCode).toBe(badPass.statusCode);
    });
  });

  // ───────────────────────── LOGOUT ─────────────────────────
  describe('GET /logout', () => {
    test('limpia la cookie token y responde 200', async () => {
      const { agent, user } = await signupAndGetAgent({ username: 'logout_suite' });
      createdUsers.push(user);

      const res = await agent.get(`${BASE_URL}/logout`);

      expect(res.statusCode).toBe(200);
      expect(hasClearedTokenCookie(res)).toBe(true);
    });

    test('tras el logout el agent ya no puede acceder a rutas protegidas', async () => {
      const { agent, user } = await signupAndGetAgent({ username: 'logout_protected' });
      createdUsers.push(user);

      await agent.get(`${BASE_URL}/logout`);

      const res = await agent
        .put(BASE_URL)
        .send({ email: user.email, username: 'nuevo_nombre' });

      expect([401, 403]).toContain(res.statusCode);
    });
  });

  // ───────────────────────── POST / y GET / ─────────────────────────
  describe('POST / (crear usuario)', () => {
    test('crea un usuario con datos válidos', async () => {
      const user = buildUser();

      const res = await request(app).post(BASE_URL).send(user);

      // Ajusta si tu controller responde 200 en vez de 201
      expect([200, 201]).toContain(res.statusCode);
      createdUsers.push(user);
    });

    test('no responde con error de servidor ante un body vacío', async () => {
      const res = await request(app).post(BASE_URL).send({});

      expect(res.statusCode).toBeLessThan(500);
    });
  });

  describe('GET / (buscar usuarios)', () => {
    test('responde correctamente y devuelve un cuerpo JSON', async () => {
      const res = await request(app).get(BASE_URL);

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/json/);
    });
  });

  // ───────────────────────── PUT / ─────────────────────────
  describe('PUT / (actualizar usuario)', () => {
    test('rechaza la petición sin autenticación (401/403)', async () => {
      const res = await request(app)
        .put(BASE_URL)
        .send({ email: uniqueEmail(), username: 'sin_token' });

      expect([401, 403]).toContain(res.statusCode);
    });

    test('rechaza un token inválido (401/403)', async () => {
      const res = await request(app)
        .put(BASE_URL)
        .set('Cookie', ['token=token.invalido.123'])
        .send({ email: uniqueEmail(), username: 'token_malo' });

      expect([401, 403]).toContain(res.statusCode);
    });

    test('actualiza el usuario autenticado con datos válidos', async () => {
      const { user, cookie } = await signupAndGetAgent({ username: 'update_suite' });
      createdUsers.push(user);

      const res = await request(app)
        .put(BASE_URL)
        .set('Cookie', cookie)
        .send({ email: user.email, username: 'username_actualizado' });

      expect(res.statusCode).toBe(200);
    });

    test('rechaza datos de actualización inválidos (400)', async () => {
      const { user, cookie } = await signupAndGetAgent({ username: 'update_invalid' });
      createdUsers.push(user);

      const res = await request(app)
        .put(BASE_URL)
        .set('Cookie', cookie)
        .send({ email: 'no-es-un-email', username: '' });

      expect(res.statusCode).toBe(400);
    });
  });

  // ───────────────────────── DELETE /:email ─────────────────────────
  describe('DELETE /:email (eliminar usuario)', () => {
    test('rechaza la petición sin autenticación (401/403)', async () => {
      const res = await request(app).delete(`${BASE_URL}/${uniqueEmail()}`);

      expect([401, 403]).toContain(res.statusCode);
    });

    test('rechaza un email con formato inválido (400)', async () => {
      const { user, cookie } = await signupAndGetAgent({ username: 'delete_invalid' });
      createdUsers.push(user);

      const res = await request(app)
        .delete(`${BASE_URL}/no-es-un-email`)
        .set('Cookie', cookie);

      expect(res.statusCode).toBe(400);
    });

    test('elimina al usuario autenticado y ya no puede iniciar sesión', async () => {
      const { user, cookie } = await signupAndGetAgent({ username: 'delete_suite' });

      const res = await request(app)
        .delete(`${BASE_URL}/${encodeURIComponent(user.email)}`)
        .set('Cookie', cookie);

      // Si falla, Jest mostrará también el body para ver el motivo del rechazo
      expect({ status: res.statusCode, body: res.body }).toMatchObject({ status: 200 });

      const loginRes = await request(app)
        .post(`${BASE_URL}/login`)
        .send({ email: user.email, password: user.password });

      expect(loginRes.statusCode).toBe(401);
    });
  });
});