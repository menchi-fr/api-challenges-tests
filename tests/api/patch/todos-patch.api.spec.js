import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * PATCH тесты для TODO API
 * 
 * PATCH используется для частичного обновления ресурсов.
 * В отличие от PUT, PATCH позволяет обновлять только отдельные поля,
 * не затрагивая остальные.
 */
test.describe('TODO API - Частичное обновление (PATCH)', () => {
  let challengerController;
  let todoController;
  let createdTodo;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();

    // Создаем базовую TODO для тестирования PATCH
    const todoData = new TodoBuilder()
      .withTitle('Исходная задача для PATCH')
      .withDescription('Исходное описание')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(todoData);
    createdTodo = await createResponse.json();
  });

  /**
   * PATCH тест #1: Обновление только заголовка
   */
  test('PATCH /todos/{id} (200) - Обновление только title', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@patch @todos @title @partial' 
    });

    // === ARRANGE ===
    const newTitle = 'Обновленный заголовок через PATCH';

    // === ACT ===
    const response = await todoController.patchTodoTitle(createdTodo.id, newTitle);

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Проверяем что заголовок изменился
    const updatedTodo = await response.json();
    expect(updatedTodo.title).toBe(newTitle);

    // 3. Проверяем что остальные поля НЕ изменились
    expect(updatedTodo.description).toBe(createdTodo.description);
    expect(updatedTodo.doneStatus).toBe(createdTodo.doneStatus);
    expect(updatedTodo.id).toBe(createdTodo.id);

    console.log(`✅ PATCH обновил только title: "${newTitle}"`);
  });

  /**
   * PATCH тест #2: Обновление только статуса выполнения
   */
  test('PATCH /todos/{id} (200) - Обновление только doneStatus', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@patch @todos @status @partial' 
    });

    // === ARRANGE ===
    const newStatus = !createdTodo.doneStatus; // Инвертируем статус

    // === ACT ===
    const response = await todoController.patchTodoStatus(createdTodo.id, newStatus);

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Проверяем что статус изменился
    const updatedTodo = await response.json();
    expect(updatedTodo.doneStatus).toBe(newStatus);

    // 3. Проверяем что остальные поля НЕ изменились
    expect(updatedTodo.title).toBe(createdTodo.title);
    expect(updatedTodo.description).toBe(createdTodo.description);
    expect(updatedTodo.id).toBe(createdTodo.id);

    console.log(`✅ PATCH обновил только doneStatus: ${newStatus}`);
  });

  /**
   * PATCH тест #3: Обновление только описания
   */
  test('PATCH /todos/{id} (200) - Обновление только description', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@patch @todos @description @partial' 
    });

    // === ARRANGE ===
    const newDescription = 'Новое описание через PATCH запрос';

    // === ACT ===
    const response = await todoController.patchTodoDescription(createdTodo.id, newDescription);

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Проверяем что описание изменилось
    const updatedTodo = await response.json();
    expect(updatedTodo.description).toBe(newDescription);

    // 3. Проверяем что остальные поля НЕ изменились
    expect(updatedTodo.title).toBe(createdTodo.title);
    expect(updatedTodo.doneStatus).toBe(createdTodo.doneStatus);
    expect(updatedTodo.id).toBe(createdTodo.id);

    console.log(`✅ PATCH обновил только description: "${newDescription}"`);
  });

  /**
   * PATCH тест #4: Обновление нескольких полей одновременно
   */
  test('PATCH /todos/{id} (200) - Обновление нескольких полей', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@patch @todos @multiple @partial' 
    });

    // === ARRANGE ===
    const patchData = {
      title: 'Новый заголовок',
      doneStatus: true
      // description намеренно не указываем
    };

    // === ACT ===
    const response = await todoController.patchTodo(createdTodo.id, patchData);

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Проверяем что указанные поля изменились
    const updatedTodo = await response.json();
    expect(updatedTodo.title).toBe(patchData.title);
    expect(updatedTodo.doneStatus).toBe(patchData.doneStatus);

    // 3. Проверяем что неуказанное поле НЕ изменилось
    expect(updatedTodo.description).toBe(createdTodo.description);
    expect(updatedTodo.id).toBe(createdTodo.id);

    console.log(`✅ PATCH обновил несколько полей: title и doneStatus`);
  });

  /**
   * PATCH тест #5: Негативный тест - PATCH несуществующей TODO
   */
  test('PATCH /todos/{id} (404) - PATCH несуществующей TODO', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@patch @todos @negative @notfound' 
    });

    // === ARRANGE ===
    const nonExistentId = 999999;
    const patchData = { title: 'Новый заголовок' };

    // === ACT ===
    const response = await todoController.patchTodo(nonExistentId, patchData);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 404
    expect(response.status()).toBe(CONFIG.STATUS_CODES.NOT_FOUND);

    // 2. Проверяем структуру ошибки
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);

    console.log(`✅ PATCH корректно возвращает 404 для несуществующего ID: ${nonExistentId}`);
  });

  /**
   * PATCH тест #6: Валидация - слишком длинный title
   */
  test('PATCH /todos/{id} (400) - Валидация длинного title', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@patch @todos @validation @negative' 
    });

    // === ARRANGE ===
    const tooLongTitle = 'A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH + 1); // 51 символ

    // === ACT ===
    const response = await todoController.patchTodoTitle(createdTodo.id, tooLongTitle);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 400
    expect(response.status()).toBe(CONFIG.STATUS_CODES.BAD_REQUEST);

    // 2. Проверяем ошибку валидации
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(responseBody.errorMessages.some(msg => 
      msg.includes('title') && msg.includes('length')
    )).toBe(true);

    console.log(`✅ PATCH корректно валидирует длину title`);
  });

  /**
   * PATCH тест #7: Пустой PATCH запрос
   */
  test('PATCH /todos/{id} (200) - Пустой PATCH запрос', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@patch @todos @empty @edge' 
    });

    // === ARRANGE ===
    const emptyPatch = {}; // Пустой объект

    // === ACT ===
    const response = await todoController.patchTodo(createdTodo.id, emptyPatch);

    // === ASSERT ===
    // 1. HTTP статус код (может быть 200 или 400, зависит от API)
    const isSuccess = response.status() === CONFIG.STATUS_CODES.OK;
    const isBadRequest = response.status() === CONFIG.STATUS_CODES.BAD_REQUEST;
    expect(isSuccess || isBadRequest).toBe(true);

    if (isSuccess) {
      // Если успех, проверяем что ничего не изменилось
      const updatedTodo = await response.json();
      expect(updatedTodo.title).toBe(createdTodo.title);
      expect(updatedTodo.description).toBe(createdTodo.description);
      expect(updatedTodo.doneStatus).toBe(createdTodo.doneStatus);
      
      console.log(`✅ Пустой PATCH принят, данные не изменились`);
    } else {
      console.log(`✅ Пустой PATCH отклонен с 400 (валидное поведение)`);
    }
  });

  /**
   * PATCH тест #8: PATCH с неизвестными полями
   */
  test('PATCH /todos/{id} (200/400) - PATCH с неизвестными полями', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@patch @todos @unknown @fields' 
    });

    // === ARRANGE ===
    const patchWithUnknown = {
      title: 'Обновленный заголовок',
      unknownField: 'Неизвестное поле',
      anotherUnknown: 12345
    };

    // === ACT ===
    const response = await todoController.patchTodo(createdTodo.id, patchWithUnknown);

    // === ASSERT ===
    // API может либо принять и проигнорировать неизвестные поля,
    // либо отклонить запрос
    const isSuccess = response.status() === CONFIG.STATUS_CODES.OK;
    const isBadRequest = response.status() === CONFIG.STATUS_CODES.BAD_REQUEST;
    expect(isSuccess || isBadRequest).toBe(true);

    if (isSuccess) {
      const updatedTodo = await response.json();
      expect(updatedTodo.title).toBe(patchWithUnknown.title);
      // Неизвестные поля не должны сохраниться
      expect(updatedTodo).not.toHaveProperty('unknownField');
      expect(updatedTodo).not.toHaveProperty('anotherUnknown');
      
      console.log(`✅ PATCH с неизвестными полями принят, известные поля обновлены`);
    } else {
      console.log(`✅ PATCH с неизвестными полями отклонен (строгая валидация)`);
    }
  });
});