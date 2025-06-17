// ========================================
// ФАЙЛ: tests/api/get/todos-special-methods.api.spec.js
// Специальные HTTP методы: HEAD, OPTIONS, XML Accept
// ========================================

import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * Тесты специальных HTTP методов для TODO API
 * Покрываем челленджи #08, #24, #25
 */
test.describe('TODO API - Специальные HTTP методы', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();

    // Создаем тестовую TODO для некоторых тестов
    const todoData = new TodoBuilder()
      .withTitle('Тестовая задача для HEAD/OPTIONS')
      .withDescription('Описание для тестирования')
      .asNotDone()
      .build();
    
    await todoController.createTodo(todoData);
  });

  /**
   * Челлендж #08: HEAD /todos (200) - получение только заголовков
   */
  test('08 - HEAD /todos (200) - Получение только заголовков', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@head @todos @headers-only' 
    });

    // === ACT ===
    const response = await todoController.getTodosHead();

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Content-Type должен быть как у GET запроса
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    // 3. Главная особенность HEAD: тело ответа должно быть пустым
    const responseText = await response.text();
    expect(responseText).toBe('');

    // 4. Но заголовки должны присутствовать (как у GET)
    expect(response.headers()).toHaveProperty('content-type');
    
    // 5. Может быть Content-Length заголовок
    const headers = response.headers();
    console.log('📋 HEAD заголовки:', Object.keys(headers).join(', '));

    console.log('✅ HEAD запрос вернул только заголовки без тела');
  });

  /**
   * Челлендж #24: OPTIONS /todos (200) - проверка поддерживаемых методов
   */
  test('24 - OPTIONS /todos (200) - Поддерживаемые HTTP методы', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@options @todos @allowed-methods' 
    });

    // === ACT ===
    const response = await todoController.getTodosOptions();

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Должен быть заголовок Allow с поддерживаемыми методами
    const allowHeader = response.headers()['allow'];
    expect(allowHeader).toBeTruthy();
    expect(typeof allowHeader).toBe('string');

    // 3. Проверяем что основные методы поддерживаются
    const allowedMethods = allowHeader.toUpperCase();
    expect(allowedMethods).toContain('GET');
    expect(allowedMethods).toContain('POST');
    expect(allowedMethods).toContain('HEAD');
    expect(allowedMethods).toContain('OPTIONS');
    
    // PUT и DELETE могут не поддерживаться на /todos эндпоинте
    // Это зависит от конкретного API
    console.log(`📋 Фактические методы: ${allowedMethods}`);

    // 4. Тело ответа обычно пустое для OPTIONS
    const responseText = await response.text();
    // Note: некоторые API могут возвращать описание методов в теле

    console.log(`✅ Поддерживаемые методы: ${allowHeader}`);
  });

  /**
   * Челлендж #25: GET /todos (200) XML - получение данных в XML формате
   */
  test('25 - GET /todos (200) XML - Получение TODO в XML формате', async ({ request }) => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todos @xml @accept-header' 
    });

    // === ACT ===
    const response = await request.get(CONFIG.ENDPOINTS.TODOS, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.XML, // application/xml
      }
    });

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Content-Type должен быть XML
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/xml');

    // 3. Тело ответа должно быть валидным XML
    const responseText = await response.text();
    
    // Проверяем основные XML признаки
    // Некоторые API возвращают XML без <?xml декларации
    expect(responseText).toContain('<todos>');
    expect(responseText).toContain('</todos>');

    // 4. Бизнес-логика: должны быть наши TODO в XML формате
    // Проверяем что есть хотя бы одна TODO (которую мы создали в beforeEach)
    expect(responseText).toContain('<todo>');
    expect(responseText).toContain('<title>');
    expect(responseText).toContain('<description>');
    expect(responseText).toContain('<doneStatus>');

    // 5. Дополнительная проверка: можем проверить конкретную TODO
    expect(responseText).toContain('Тестовая задача для HEAD/OPTIONS');

    console.log('✅ XML формат получен корректно');
    console.log('📄 XML содержимое (первые 200 символов):', responseText.substring(0, 200) + '...');
  });
});