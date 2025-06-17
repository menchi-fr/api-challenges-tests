// ========================================
// ФАЙЛ: tests/api/post/todos-validation.api.spec.js
// Недостающие POST тесты для валидации и обновления
// ========================================

import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * POST тесты с валидацией и обновлением
 * Покрываем челленджи #10, #17, #18
 */
test.describe('TODO API - POST Валидация и обновление', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  /**
   * Челлендж #10: POST /todos (400) doneStatus - невалидный статус
   */
  test('10 - POST /todos (400) - Невалидный doneStatus', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @validation @negative @doneStatus' 
    });

    // === ARRANGE ===
    // Создаем TODO с невалидным doneStatus (строка вместо boolean)
    const invalidTodoData = {
      title: 'Тест с невалидным статусом',
      description: 'Описание',
      doneStatus: 'invalid_status' // Должно быть boolean
    };

    // === ACT ===
    const response = await todoController.createTodo(invalidTodoData);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 400
    expect(response.status()).toBe(CONFIG.STATUS_CODES.BAD_REQUEST);

    // 2. Проверяем структуру ошибки
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);

    // 3. Бизнес-логика: ошибка должна содержать информацию о doneStatus
    const errorMessage = responseBody.errorMessages.join(' ').toLowerCase();
    expect(errorMessage).toContain('donestatus');

    console.log('✅ Валидация doneStatus работает корректно');
    console.log('📋 Ошибка:', responseBody.errorMessages[0]);
  });

  /**
   * Челлендж #17: POST /todos/{id} (200) - обновление существующей TODO
   */
  test('17 - POST /todos/{id} (200) - Обновление существующей TODO', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @update @positive' 
    });

    // === ARRANGE ===
    // Сначала создаем TODO
    const originalTodoData = new TodoBuilder()
      .withTitle('Исходная задача')
      .withDescription('Исходное описание')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(originalTodoData);
    expect(createResponse.status()).toBe(CONFIG.STATUS_CODES.CREATED);
    
    const createdTodo = await createResponse.json();
    const todoId = createdTodo.id;

    // Подготавливаем данные для обновления
    const updateData = {
      title: 'Обновленная задача',
      description: 'Обновленное описание',
      doneStatus: true
    };

    // === ACT ===
    const response = await todoController.updateTodo(todoId, updateData);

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

    // 4. Проверяем что данные обновились
    expect(updatedTodo.id).toBe(todoId); // ID не должен изменяться
    expect(updatedTodo.title).toBe(updateData.title);
    expect(updatedTodo.description).toBe(updateData.description);
    expect(updatedTodo.doneStatus).toBe(updateData.doneStatus);

    console.log(`✅ TODO с ID ${todoId} успешно обновлена`);
    console.log(`📝 Новый заголовок: "${updatedTodo.title}"`);
  });

  /**
   * Челлендж #18: POST /todos/{id} (404) - обновление несуществующей TODO
   */
  test('18 - POST /todos/{id} (404) - Обновление несуществующей TODO', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @update @negative @404' 
    });

    // === ARRANGE ===
    const nonExistentId = 999999; // ID, которого точно не существует
    const updateData = {
      title: 'Попытка обновить несуществующую задачу',
      description: 'Этого не должно произойти',
      doneStatus: true
    };

    // === ACT ===
    const response = await todoController.updateTodo(nonExistentId, updateData);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 404
    expect(response.status()).toBe(CONFIG.STATUS_CODES.NOT_FOUND);

    // 2. Проверяем структуру ошибки
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);

    // 3. Бизнес-логика: ошибка должна содержать информацию о том, что TODO не найдена
    const errorMessage = responseBody.errorMessages.join(' ').toLowerCase();
    // API может возвращать разные формулировки ошибки
    expect(
      errorMessage.includes('could not find') || 
      errorMessage.includes('no such todo') || 
      errorMessage.includes('not found')
    ).toBe(true);

    console.log(`✅ Корректно получили 404 для обновления несуществующего ID: ${nonExistentId}`);
    console.log('📋 Ошибка:', responseBody.errorMessages[0]);
  });

  /**
   * Дополнительный тест: Проверка что POST обновление работает частично
   */
  test('POST /todos/{id} - Частичное обновление (только title)', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @update @partial' 
    });

    // === ARRANGE ===
    // Создаем TODO
    const originalData = new TodoBuilder()
      .withTitle('Исходная задача')
      .withDescription('Исходное описание')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(originalData);
    const createdTodo = await createResponse.json();

    // Обновляем только title
    const partialUpdate = {
      title: 'Только новый заголовок'
      // description и doneStatus НЕ указываем
    };

    // === ACT ===
    const response = await todoController.updateTodo(createdTodo.id, partialUpdate);

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    const updatedTodo = await response.json();
    
    // Проверяем что title изменился
    expect(updatedTodo.title).toBe(partialUpdate.title);
    
    // Проверяем что остальные поля остались как были
    expect(updatedTodo.description).toBe(createdTodo.description);
    expect(updatedTodo.doneStatus).toBe(createdTodo.doneStatus);
    expect(updatedTodo.id).toBe(createdTodo.id);

    console.log('✅ Частичное обновление через POST работает корректно');
  });
});