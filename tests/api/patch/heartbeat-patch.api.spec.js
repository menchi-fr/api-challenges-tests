import { test, expect } from '@playwright/test';
import { HeartbeatController } from '../../../src/api/controllers/heartbeat.controller.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * Официальные PATCH тесты из API Challenges
 * 
 * Эти тесты проверяют поведение системных эндпоинтов
 * с различными HTTP методами.
 */
test.describe('System API - PATCH и Method Override тесты', () => {
  let heartbeatController;

  test.beforeEach(async ({ request }) => {
    heartbeatController = new HeartbeatController(request);
  });

  /**
   * Тест #42: PATCH /heartbeat (500) - Internal Server Error
   */
  test('42 - PATCH /heartbeat (500) - Internal Server Error', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@patch @heartbeat @error500' 
    });

    // === ACT ===
    const response = await heartbeatController.patchHeartbeat();

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.INTERNAL_SERVER_ERROR);

    console.log('✅ PATCH /heartbeat корректно возвращает 500');
  });

  /**
   * Тест #46: POST /heartbeat as PATCH (500) - Method Override
   */
  test('46 - POST /heartbeat as PATCH (500) - HTTP Method Override', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @heartbeat @override @patch' 
    });

    // === ACT ===
    const response = await heartbeatController.postAsPatch();

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.INTERNAL_SERVER_ERROR);

    console.log('✅ POST with X-HTTP-Method-Override: PATCH возвращает 500');
  });

  /**
   * Тест #44: GET /heartbeat (204) - Проверка работы сервера
   */
  test('44 - GET /heartbeat (204) - Проверка состояния сервера', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @heartbeat @health' 
    });

    // === ACT ===
    const response = await heartbeatController.getHeartbeat();

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.NO_CONTENT);

    // No Content означает что тело ответа должно быть пустым
    const responseText = await response.text();
    expect(responseText).toBe('');

    console.log('✅ GET /heartbeat возвращает 204 - сервер работает');
  });

  /**
   * Тест #43: TRACE /heartbeat (501) - Not Implemented
   */
  test('43 - TRACE /heartbeat (501) - Not Implemented', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@trace @heartbeat @notimplemented' 
    });

    // === ACT ===
    const response = await heartbeatController.traceHeartbeat();

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.NOT_IMPLEMENTED);

    console.log('✅ TRACE /heartbeat корректно возвращает 501');
  });

  /**
   * Тест #47: POST /heartbeat as TRACE (501) - Method Override
   */
  test('47 - POST /heartbeat as TRACE (501) - HTTP Method Override', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @heartbeat @override @trace' 
    });

    // === ACT ===
    const response = await heartbeatController.postAsTrace();

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.NOT_IMPLEMENTED);

    console.log('✅ POST with X-HTTP-Method-Override: TRACE возвращает 501');
  });
});