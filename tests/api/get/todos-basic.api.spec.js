// ========================================
// ФАЙЛ: tests/api/get/todos-basic.api.spec.js
// Базовые GET тесты из официальных челленджей API Challenges
// ========================================

import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * Базовые GET тесты для TODO API
 * Покрываем официальные челленджи #03, #05, #06, #07
 */
test.describe('TODO API - Базовые GET тесты', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  /**
   * Челлендж #03: GET /todos (200) - получение всех todos
   */
  test('03 - GET /todos (200) - Получение всех TODO', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todos @basic' 
    });

    // === ACT ===
    const response = await todoController.getAllTodos();

    // === ASSERT ===
    // 1. Проверяем HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Проверяем Content-Type
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    // 3. Проверяем структуру ответа
    const body = await response.json();
    expect(body).toHaveProperty('todos');
    expect(Array.isArray(body.todos)).toBe(true);

    // 4. Бизнес-логика: первоначально TODO список может быть пустым
    expect(body.todos.length).toBeGreaterThanOrEqual(0);

    console.log(`✅ Получено ${body.todos.length} TODO задач`);
  });

  /**
   * Челлендж #05: GET /todos/{id} (200) - получение конкретной TODO
   */
  test('05 - GET /todos/{id} (200) - Получение TODO по ID', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todos @by-id @positive' 
    });

    // === ARRANGE ===
    // Сначала создаем TODO, чтобы было что получать
    const todoData = new TodoBuilder()
      .withTitle('Тестовая задача для получения')
      .withDescription('Описание для тестирования GET по ID')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(todoData);
    expect(createResponse.status()).toBe(CONFIG.STATUS_CODES.CREATED);
    
    const createdTodo = await createResponse.json();
    const todoId = createdTodo.id;

    // === ACT ===
    const response = await todoController.getTodoById(todoId);

    // === ASSERT ===
    // 1. HTTP статус код
    expect(response.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Content-Type
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    // 3. Структура и бизнес-логика
    const responseBody = await response.json();
    
    // API Challenges возвращает массив даже для одного TODO
    expect(responseBody).toHaveProperty('todos');
    expect(Array.isArray(responseBody.todos)).toBe(true);
    expect(responseBody.todos.length).toBe(1);
    
    const retrievedTodo = responseBody.todos[0];
    expect(retrievedTodo).toHaveProperty('id');
    expect(retrievedTodo).toHaveProperty('title');
    expect(retrievedTodo).toHaveProperty('description');
    expect(retrievedTodo).toHaveProperty('doneStatus');

    // 4. Проверяем что получили именно ту TODO, которую создали
    expect(retrievedTodo.id).toBe(todoId);
    expect(retrievedTodo.title).toBe(todoData.title);
    expect(retrievedTodo.description).toBe(todoData.description);
    expect(retrievedTodo.doneStatus).toBe(todoData.doneStatus);

    console.log(`✅ Получена TODO с ID: ${todoId}, title: "${retrievedTodo.title}"`);
  });

  /**
   * Челлендж #06: GET /todos/{id} (404) - несуществующая TODO
   */
  test('06 - GET /todos/{id} (404) - TODO не существует', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todos @by-id @negative @404' 
    });

    // === ARRANGE ===
    const nonExistentId = 999999; // ID, которого точно не существует

    // === ACT ===
    const response = await todoController.getTodoById(nonExistentId);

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
    // Исправляем проверку - API возвращает "could not find an instance"
    expect(errorMessage).toContain('could not find');

    console.log(`✅ Корректно получили 404 для несуществующего ID: ${nonExistentId}`);
  });

  /**
   * Челлендж #07: GET /todos (200) ?filter - фильтрация по статусу
   */
  test('07 - GET /todos (200) ?filter - Фильтрация по doneStatus', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todos @filter @done-status' 
    });

    // === ARRANGE ===
    // Создаем несколько TODO с разными статусами
    const completedTodo = new TodoBuilder()
      .withTitle('Завершенная задача')
      .withDescription('Эта задача выполнена')
      .asDone() // doneStatus = true
      .build();

    const incompleteTodo = new TodoBuilder()
      .withTitle('Незавершенная задача')
      .withDescription('Эта задача не выполнена')
      .asNotDone() // doneStatus = false
      .build();

    // Создаем обе TODO
    await todoController.createTodo(completedTodo);
    await todoController.createTodo(incompleteTodo);

    // === ACT & ASSERT ===
    
    // Тест 1: Фильтр по завершенным задачам (doneStatus=true)
    const completedResponse = await todoController.getTodosWithFilter(true);
    expect(completedResponse.status()).toBe(CONFIG.STATUS_CODES.OK);

    const completedBody = await completedResponse.json();
    expect(completedBody).toHaveProperty('todos');
    expect(Array.isArray(completedBody.todos)).toBe(true);

    // Все возвращенные TODO должны иметь doneStatus = true
    completedBody.todos.forEach(todo => {
      expect(todo.doneStatus).toBe(true);
    });

    // Тест 2: Фильтр по незавершенным задачам (doneStatus=false)
    const incompleteResponse = await todoController.getTodosWithFilter(false);
    expect(incompleteResponse.status()).toBe(CONFIG.STATUS_CODES.OK);

    const incompleteBody = await incompleteResponse.json();
    expect(incompleteBody).toHaveProperty('todos');
    expect(Array.isArray(incompleteBody.todos)).toBe(true);

    // Все возвращенные TODO должны иметь doneStatus = false
    incompleteBody.todos.forEach(todo => {
      expect(todo.doneStatus).toBe(false);
    });

    // Бизнес-логика: у нас должны быть и завершенные, и незавершенные задачи
    expect(completedBody.todos.length).toBeGreaterThan(0);
    expect(incompleteBody.todos.length).toBeGreaterThan(0);

    console.log(`✅ Фильтрация работает: ${completedBody.todos.length} завершенных, ${incompleteBody.todos.length} незавершенных`);
  });
  /**
   * Тест #8: GET /todo (404) - Проверка неправильного эндпоинта (singular вместо plural)
   * 
   * Этот тест проверяет официальный challenge #04 из API Challenges:
   * "Issue a GET request on the `/todo` end point should 404 because nouns should be plural"
   */
  test('04 - GET /todo (404) not plural - Неправильный эндпоинт', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@get @todo @negative @404 @official' 
    });

    // === ACT ===
    // Делаем запрос к /todo вместо /todos (singular вместо plural)
    const response = await todoController.request.get(CONFIG.ENDPOINTS.TODO_SINGULAR, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: challengerController.getChallengerToken(),
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,
      }
    });

    // === ASSERT ===
    // 1. HTTP статус код должен быть 404
    expect(response.status()).toBe(CONFIG.STATUS_CODES.NOT_FOUND);

    // 2. Проверяем что это именно ошибка из-за неправильного эндпоинта
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);

    console.log('✅ GET /todo корректно возвращает 404 - эндпоинт должен быть plural (/todos)');
    console.log(`📋 Ошибка: ${responseBody.errorMessages[0]}`);
  });
});