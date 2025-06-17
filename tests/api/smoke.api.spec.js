import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../src/api/controllers/challenger.controller.js';
import { CONFIG } from '../../src/config/config.js';

/**
 * Smoke тесты - базовая проверка, что API работает
 */
test.describe('API Challenges - Smoke Tests', () => {
  let challengerController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
  });

  /**
   * Тест #1: Создание challenger
   */
  test('01 - POST /challenger (201) - Создание нового challenger', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@smoke @post @challenger @critical' 
    });

    // === ACT ===
    const { response, challengerToken } = await challengerController.createChallenger();

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);
    expect(challengerToken).toBeTruthy();
    expect(challengerToken).not.toBe('');
    expect(ChallengerController.isValidToken(challengerToken)).toBe(true);

    const headers = response.headers();
    expect(headers[CONFIG.HEADERS.CHALLENGER.toLowerCase()]).toBe(challengerToken);

    const responseText = await response.text();
    expect(responseText).toBe('');

    expect(challengerController.getChallengerToken()).toBe(challengerToken);

    console.log(`✅ Тест пройден! Создан challenger: ${challengerToken}`);
  });

  /**
   * Тест #2: Получение списка challenges (ИСПРАВЛЕНО)
   */
  test('02 - GET /challenges (200) - Получение списка challenges', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@smoke @get @challenges @critical' 
    });

    // === ARRANGE ===
    await challengerController.createChallenger();

    // === ACT ===
    const response = await challengerController.getChallenges();

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const body = await response.json();
    
    expect(body).toHaveProperty('challenges');
    expect(Array.isArray(body.challenges)).toBe(true);
    expect(body.challenges.length).toBe(59);

    // ИСПРАВЛЕНИЕ: проверяем реальную структуру challenge
    const firstChallenge = body.challenges[0];
    expect(firstChallenge).toHaveProperty('id');
    expect(firstChallenge).toHaveProperty('name');
    expect(firstChallenge).toHaveProperty('description');
    expect(firstChallenge).toHaveProperty('status'); // ✅ Исправлено: status вместо done

    // Проверяем типы данных
    expect(typeof firstChallenge.id).toBe('number');      // ✅ Исправлено: number вместо string
    expect(typeof firstChallenge.name).toBe('string');
    expect(typeof firstChallenge.description).toBe('string');
    expect(typeof firstChallenge.status).toBe('boolean'); // ✅ Исправлено: status вместо done

    // Дополнительная проверка: выводим структуру для понимания
    console.log(`✅ Получено ${body.challenges.length} challenges`);
    console.log('📋 Структура первого challenge:', JSON.stringify(firstChallenge, null, 2));
  });

  /**
   * Тест #3: Проверка доступности API без токена (ОБНОВЛЕНО)
   * 
   * Похоже, что API Challenges позволяет получать список challenges 
   * даже без регистрации, но с ограниченной информацией.
   */
  test('03 - GET /challenges без токена - проверяем поведение', async ({ request }) => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@smoke @get @challenges @anonymous' 
    });

    // === ACT ===
    const response = await request.get(CONFIG.ENDPOINTS.CHALLENGES);

    // === ASSERT ===
    // API возвращает 200, но возможно с ограниченными данными
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    const body = await response.json();
    expect(body).toHaveProperty('challenges');
    expect(Array.isArray(body.challenges)).toBe(true);

    console.log('✅ API доступен без токена, но возможно с ограничениями');
    console.log(`📊 Количество challenges без токена: ${body.challenges.length}`);
  });

  /**
   * Тест #4: Новый тест - сравнение данных с токеном и без токена
   */
  test('04 - Сравнение /challenges с токеном и без токена', async ({ request }) => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@smoke @get @challenges @comparison' 
    });

    // Запрос без токена
    const responseWithoutToken = await request.get(CONFIG.ENDPOINTS.CHALLENGES);
    const bodyWithoutToken = await responseWithoutToken.json();

    // Запрос с токеном
    await challengerController.createChallenger();
    const responseWithToken = await challengerController.getChallenges();
    const bodyWithToken = await responseWithToken.json();

    // Сравниваем результаты
    console.log(`📊 Challenges без токена: ${bodyWithoutToken.challenges.length}`);
    console.log(`📊 Challenges с токеном: ${bodyWithToken.challenges.length}`);

    // Проверяем, что с токеном данные более полные или отличаются
    expect(bodyWithToken.challenges.length).toBeGreaterThanOrEqual(bodyWithoutToken.challenges.length);

    // Проверяем структуру данных с токеном и без
    if (bodyWithToken.challenges.length > 0 && bodyWithoutToken.challenges.length > 0) {
      const challengeWithToken = bodyWithToken.challenges[0];
      const challengeWithoutToken = bodyWithoutToken.challenges[0];
      
      console.log('🔍 Challenge с токеном:', JSON.stringify(challengeWithToken, null, 2));
      console.log('🔍 Challenge без токена:', JSON.stringify(challengeWithoutToken, null, 2));
    }
  });
});