// ========================================
// ФАЙЛ: tests/api/put/todos-put.api.spec.js
// PUT тесты для полной замены TODO
// ========================================

import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * PUT тесты для TODO API
 * PUT используется для полной замены ресурса
 * Покрываем челленджи #16, #19, #20, #21, #22
 */
test.describe('TODO API - PUT тесты (полная замена)', () => {
  let challengerController;
  let todoController;
  let createdTodo;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();

    // Создаем базовую TODO для большинства тестов
    const todoData = new TodoBuilder()
      .withTitle('Исходная задача для PUT')
      .withDescription('Исходное описание')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(todoData);
    createdTodo = await createResponse.json();
  });

  /**
   * Челлендж #16: PUT /todos/{id} (400) - нельзя создать TODO через PUT
   */
  test('16 - PUT /todos/{id} (400) - Нельзя создать TODO через PUT', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@put @todos @negative @creation @400' 
    });

    // === ARRANGE ===
    const nonExistentId = 999999;
    const todoData = new TodoBuilder().asValid().build();

    // === ACT ===
    const response = await todoController.replaceTodo(nonExistentId, todoData);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 400 (Bad Request)
    expect(response.status()).toBe(CONFIG.STATUS_CODES.BAD_REQUEST);

    // 2. Проверяем структуру ошибки
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);

    console.log('✅ PUT не позволяет создавать новые TODO');
    console.log('📋 Ошибка:', responseBody.errorMessages[0]);
  });

  /**
   * Челлендж #19: PUT /todos/{id} full (200) - полная замена с всеми полями
   */
  test('19 - PUT /todos/{id} full (200) - Полная замена TODO', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@put @todos @full @replacement @200' 
    });

    // === ARRANGE ===
    const newTodoData = {
      title: 'Полностью новый заголовок',
      description: 'Полностью новое описание', 
      doneStatus: true
    };

    // === ACT ===
    const response = await todoController.replaceTodo(createdTodo.id, newTodoData);

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Content-Type
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    // 3. Структура и бизнес-логика
    const updatedTodo = await response.json();
    expect(updatedTodo).toHaveProperty('id');
    expect(updatedTodo).toHaveProperty('title');
    expect(updatedTodo).toHaveProperty('description');
    expect(updatedTodo).toHaveProperty('doneStatus');

    // 4. Проверяем что все поля заменились
    expect(updatedTodo.id).toBe(createdTodo.id); // ID остается тем же
    expect(updatedTodo.title).toBe(newTodoData.title);
    expect(updatedTodo.description).toBe(newTodoData.description);
    expect(updatedTodo.doneStatus).toBe(newTodoData.doneStatus);

    console.log('✅ PUT полностью заменил TODO');
    console.log(`📝 Новые данные: "${updatedTodo.title}", выполнено: ${updatedTodo.doneStatus}`);
  });

  /**
   * Челлендж #20: PUT /todos/{id} partial (200) - только обязательные поля
   */
  test('20 - PUT /todos/{id} partial (200) - Только обязательные поля', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@put @todos @partial @minimal @200' 
    });

    // === ARRANGE ===
    const minimalData = {
      title: 'Только заголовок через PUT'
      // description и doneStatus НЕ указываем
    };

    // === ACT ===
    const response = await todoController.replaceTodo(createdTodo.id, minimalData);

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Проверяем результат
    const updatedTodo = await response.json();
    expect(updatedTodo.title).toBe(minimalData.title);
    
    // 3. При PUT без указания полей, они должны принимать значения по умолчанию
    expect(updatedTodo.description).toBe(''); // Пустая строка по умолчанию
    expect(updatedTodo.doneStatus).toBe(false); // false по умолчанию
    expect(updatedTodo.id).toBe(createdTodo.id);

    console.log('✅ PUT с минимальными данными работает');
    console.log(`📝 Заголовок: "${updatedTodo.title}", description сброшено в пустую строку`);
  });

  /**
   * Челлендж #21: PUT /todos/{id} no title (400) - без обязательного title
   */
  test('21 - PUT /todos/{id} no title (400) - Без обязательного title', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@put @todos @validation @negative @no-title @400' 
    });

    // === ARRANGE ===
    const dataWithoutTitle = {
      description: 'Описание без заголовка',
      doneStatus: true
      // title намеренно НЕ указываем
    };

    // === ACT ===
    const response = await todoController.replaceTodo(createdTodo.id, dataWithoutTitle);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 400
    expect(response.status()).toBe(CONFIG.STATUS_CODES.BAD_REQUEST);

    // 2. Проверяем ошибку валидации
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);

    // 3. Ошибка должна указывать на проблему с title
    const errorMessage = responseBody.errorMessages.join(' ').toLowerCase();
    expect(errorMessage).toContain('title');

    console.log('✅ PUT корректно требует обязательное поле title');
    console.log('📋 Ошибка:', responseBody.errorMessages[0]);
  });

  /**
   * Челлендж #22: PUT /todos/{id} no amend id (400) - ID в payload не совпадает
   */
  test('22 - PUT /todos/{id} no amend id (400) - ID в payload не совпадает с URL', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@put @todos @validation @negative @id-mismatch @400' 
    });

    // === ARRANGE ===
    const differentId = createdTodo.id + 1000; // Заведомо другой ID
    const todoDataWithDifferentId = {
      id: differentId, // ID отличается от того, что в URL
      title: 'Заголовок с неправильным ID',
      description: 'Описание',
      doneStatus: false
    };

    // === ACT ===
    // Отправляем PUT с ID в URL = createdTodo.id, но в payload = differentId
    const response = await todoController.replaceTodo(createdTodo.id, todoDataWithDifferentId);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 400
    expect(response.status()).toBe(CONFIG.STATUS_CODES.BAD_REQUEST);

    // 2. Проверяем ошибку
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);

    // 3. Ошибка должна указывать на несоответствие ID
    const errorMessage = responseBody.errorMessages.join(' ').toLowerCase();
    expect(
      errorMessage.includes('id') && 
      (errorMessage.includes('mismatch') || errorMessage.includes('different') || errorMessage.includes('amend'))
    ).toBe(true);

    console.log('✅ PUT корректно проверяет соответствие ID в URL и payload');
    console.log('📋 Ошибка:', responseBody.errorMessages[0]);
  });

  /**
   * Дополнительный тест: PUT с правильным ID в payload
   */
  test('PUT /todos/{id} - С правильным ID в payload', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@put @todos @positive @id-match' 
    });

    // === ARRANGE ===
    const todoDataWithCorrectId = {
      id: createdTodo.id, // ID совпадает с URL
      title: 'Заголовок с правильным ID',
      description: 'Описание с правильным ID',
      doneStatus: true
    };

    // === ACT ===
    const response = await todoController.replaceTodo(createdTodo.id, todoDataWithCorrectId);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 200
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Проверяем что замена прошла успешно
    const updatedTodo = await response.json();
    expect(updatedTodo.id).toBe(createdTodo.id);
    expect(updatedTodo.title).toBe(todoDataWithCorrectId.title);
    expect(updatedTodo.description).toBe(todoDataWithCorrectId.description);
    expect(updatedTodo.doneStatus).toBe(todoDataWithCorrectId.doneStatus);

    console.log('✅ PUT с правильным ID в payload работает корректно');
  });
});