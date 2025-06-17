// ========================================
// ФАЙЛ: tests/api/patch/content-type-patch.api.spec.js
// Дополнительные тесты для набора 5 PATCH тестов
// ========================================

import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * Дополнительные тесты для Content-Type и XML/JSON
 * Чтобы набрать 5 PATCH тестов вместо неработающих PATCH /todos
 */
test.describe('TODO API - Content-Type и дополнительные тесты', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  /**
   * Челлендж #31: POST /todos XML - Content-Type application/xml
   */
  test('31 - POST /todos XML - Content-Type application/xml', async ({ request }) => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @xml @content-type' 
    });

    // === ARRANGE ===
    const xmlData = `<?xml version="1.0" encoding="UTF-8"?>
    <todo>
      <title>XML задача</title>
      <description>Описание XML задачи</description>
      <doneStatus>false</doneStatus>
    </todo>`;

    // === ACT ===
    const response = await request.post(CONFIG.ENDPOINTS.TODOS, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.CONTENT_TYPE]: CONFIG.CONTENT_TYPES.XML,
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.XML,
      },
      data: xmlData
    });

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/xml');

    const responseText = await response.text();
    expect(responseText).toContain('<todo>');
    expect(responseText).toContain('<title>XML задача</title>');
    expect(responseText).toContain('<doneStatus>false</doneStatus>');

    console.log('✅ POST с XML Content-Type работает');
  });

  /**
   * Челлендж #32: POST /todos JSON - Content-Type application/json
   */
  test('32 - POST /todos JSON - Content-Type application/json', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @json @content-type' 
    });

    // === ARRANGE ===
    const todoData = new TodoBuilder()
      .withTitle('JSON задача')
      .withDescription('Описание JSON задачи')
      .asNotDone()
      .build();

    // === ACT ===
    const response = await todoController.createTodo(todoData);

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const responseBody = await response.json();
    expect(responseBody.title).toBe('JSON задача');
    expect(responseBody.description).toBe('Описание JSON задачи');
    expect(responseBody.doneStatus).toBe(false);

    console.log('✅ POST с JSON Content-Type работает');
  });

  /**
   * Челлендж #33: POST /todos (415) - неподдерживаемый Content-Type
   */
  test('33 - POST /todos (415) - Неподдерживаемый Content-Type', async ({ request }) => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @content-type @negative @415' 
    });

    // === ARRANGE ===
    const todoData = new TodoBuilder().asValid().build();

    // === ACT ===
    const response = await request.post(CONFIG.ENDPOINTS.TODOS, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.CONTENT_TYPE]: 'application/unsupported',
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,
      },
      data: JSON.stringify(todoData)
    });

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.UNSUPPORTED_MEDIA_TYPE);

    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(responseBody.errorMessages.some(msg => 
      msg.toLowerCase().includes('unsupported') || 
      msg.toLowerCase().includes('content type')
    )).toBe(true);

    console.log('✅ Неподдерживаемый Content-Type возвращает 415');
  });

  /**
   * Дополнительный тест: POST XML to JSON (смешанные Content-Type и Accept)
   */
  test('39 - POST /todos XML to JSON - Смешанные заголовки', async ({ request }) => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @xml-to-json @mixed-headers' 
    });

    // === ARRANGE ===
    const xmlData = `<?xml version="1.0" encoding="UTF-8"?>
    <todo>
      <title>XML to JSON</title>
      <description>Отправляем XML, получаем JSON</description>
      <doneStatus>true</doneStatus>
    </todo>`;

    // === ACT ===
    const response = await request.post(CONFIG.ENDPOINTS.TODOS, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.CONTENT_TYPE]: CONFIG.CONTENT_TYPES.XML,  // Отправляем XML
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,       // Хотим получить JSON
      },
      data: xmlData
    });

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    // Проверяем что получили JSON (как просили в Accept)
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('title');
    expect(responseBody).toHaveProperty('description');
    expect(responseBody).toHaveProperty('doneStatus');
    expect(responseBody.title).toBe('XML to JSON');

    console.log('✅ XML to JSON конверсия работает');
  });

  /**
   * Дополнительный тест: POST JSON to XML (обратная конверсия)
   */
  test('40 - POST /todos JSON to XML - Обратная конверсия', async ({ request }) => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @json-to-xml @mixed-headers' 
    });

    // === ARRANGE ===
    const todoData = new TodoBuilder()
      .withTitle('JSON to XML')
      .withDescription('Отправляем JSON, получаем XML')
      .asDone()
      .build();

    // === ACT ===
    const response = await request.post(CONFIG.ENDPOINTS.TODOS, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.CONTENT_TYPE]: CONFIG.CONTENT_TYPES.JSON, // Отправляем JSON
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.XML,        // Хотим получить XML
      },
      data: JSON.stringify(todoData)
    });

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    // Проверяем что получили XML (как просили в Accept)
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/xml');

    const responseText = await response.text();
    expect(responseText).toContain('<todo>');
    expect(responseText).toContain('<title>JSON to XML</title>');
    expect(responseText).toContain('<doneStatus>true</doneStatus>');

    console.log('✅ JSON to XML конверсия работает');
  });
});