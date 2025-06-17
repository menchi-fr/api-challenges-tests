import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * Недостающие GET тесты из API Challenges
 */
test.describe('TODO API - Дополнительные GET тесты', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  /**
   * Тест #04: GET /todo (404) - единственное число должно вернуть 404
   */
  test('04 - GET /todo (404) - Единственное число вместо множественного', async ({ request }) => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todo @singular @negative' 
    });

    // === ACT ===
    // Делаем запрос к /todo (единственное число) вместо /todos (множественное)
    const response = await request.get(CONFIG.ENDPOINTS.TODO_SINGULAR, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,
      }
    });

    // === ASSERT ===
    // Должен вернуть 404, так как правильный эндпоинт - /todos (множественное число)
    expect(response.status()).toBe(CONFIG.STATUS_CODES.NOT_FOUND);

    console.log('✅ API корректно возвращает 404 для /todo (единственное число)');
  });

  /**
   * Тест #25: GET /todos (200) XML - запрос XML формата
   */
  test('25 - GET /todos (200) XML - Получение TODO в XML формате', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todos @xml @accept' 
    });

    // === ARRANGE ===
    // Создаем TODO для тестирования
    const todoData = new TodoBuilder().withTitle('XML тест').build();
    await todoController.createTodo(todoData);

    // === ACT ===
    const response = await todoController.request.get(CONFIG.ENDPOINTS.TODOS, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.XML, // Запрашиваем XML
      }
    });

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // Проверяем Content-Type
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/xml');

    // Проверяем что ответ содержит XML
    const responseText = await response.text();
    expect(responseText).toContain('<');
    expect(responseText).toContain('>');
    expect(responseText).toContain('todo'); // Должно быть XML с элементами todo

    console.log('✅ API возвращает TODO в XML формате');
  });

  /**
   * Тест #26: GET /todos (200) JSON - явный запрос JSON формата
   */
  test('26 - GET /todos (200) JSON - Получение TODO в JSON формате', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todos @json @accept' 
    });

    // === ARRANGE ===
    const todoData = new TodoBuilder().withTitle('JSON тест').build();
    await todoController.createTodo(todoData);

    // === ACT ===
    const response = await todoController.request.get(CONFIG.ENDPOINTS.TODOS, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON, // Явно запрашиваем JSON
      }
    });

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // Проверяем Content-Type
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    // Проверяем что можем распарсить JSON
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('todos');
    expect(Array.isArray(responseBody.todos)).toBe(true);

    console.log('✅ API возвращает TODO в JSON формате');
  });

  /**
   * Тест #27: GET /todos (200) ANY - Accept: */*
   */
  test('27 - GET /todos (200) ANY - Accept любого формата', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todos @any @accept' 
    });

    // === ACT ===
    const response = await todoController.request.get(CONFIG.ENDPOINTS.TODOS, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.ANY, // Принимаем любой формат
      }
    });

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // По умолчанию должен вернуть JSON
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('todos');

    console.log('✅ API с Accept: */* возвращает JSON по умолчанию');
  });

  /**
   * Тест #30: GET /todos (406) - неподдерживаемый Accept заголовок
   */
  test('30 - GET /todos (406) - Неподдерживаемый Accept формат', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todos @gzip @negative' 
    });

    // === ACT ===
    const response = await todoController.request.get(CONFIG.ENDPOINTS.TODOS, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.GZIP, // Неподдерживаемый формат
      }
    });

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.NOT_ACCEPTABLE);

    console.log('✅ API корректно возвращает 406 для неподдерживаемого Accept');
  });
});