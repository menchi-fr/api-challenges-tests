import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * Тесты создания TODO задач (POST /todos)
 * 
 * Здесь проверяем различные сценарии создания задач:
 * - Позитивные сценарии (валидные данные)
 * - Негативные сценарии (невалидные данные)
 * - Граничные случаи (лимиты полей)
 */
test.describe('TODO API - Создание задач (POST)', () => {
  let challengerController;
  let todoController;

  // Подготовка для каждого теста
  test.beforeEach(async ({ request }) => {
    // Создаем контроллеры
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    
    // Регистрируемся для получения токена
    await challengerController.createChallenger();
    
    console.log(`🎯 Тест запущен с challenger: ${challengerController.getChallengerToken()}`);
  });

  /**
   * Тест #09: Базовое создание TODO
   * Самый простой позитивный сценарий
   */
  test('09 - POST /todos (201) - Создание простой TODO задачи', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @create @positive @smoke' 
    });

    // === ARRANGE ===
    const todoData = {
      title: 'Моя первая задача',
      description: 'Описание первой задачи',
      doneStatus: false
    };

    // === ACT ===
    const response = await todoController.createTodo(todoData);

    // === ASSERT ===
    
    // 1. Проверяем HTTP статус
    expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    // 2. Проверяем Content-Type
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    // 3. Проверяем структуру ответа
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('id');
    expect(responseBody).toHaveProperty('title');
    expect(responseBody).toHaveProperty('description');
    expect(responseBody).toHaveProperty('doneStatus');

    // 4. Проверяем корректность сохраненных данных
    expect(responseBody.title).toBe(todoData.title);
    expect(responseBody.description).toBe(todoData.description);
    expect(responseBody.doneStatus).toBe(todoData.doneStatus);

    // 5. Проверяем что ID создан (число больше 0)
    expect(typeof responseBody.id).toBe('number');
    expect(responseBody.id).toBeGreaterThan(0);

    console.log(`✅ TODO создан с ID: ${responseBody.id}`);
  });

  /**
   * Тест #13: Создание TODO с максимальными лимитами
   * Проверяем граничные значения полей
   */
  test('13 - POST /todos (201) - Создание с максимальными лимитами', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @create @boundary @limits' 
    });

    // === ARRANGE ===
    const todoData = {
      title: 'A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH), // 50 символов
      description: 'B'.repeat(CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH), // 200 символов
      doneStatus: true
    };

    // === ACT ===
    const response = await todoController.createTodo(todoData);

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    const responseBody = await response.json();
    expect(responseBody.title).toBe(todoData.title);
    expect(responseBody.description).toBe(todoData.description);
    expect(responseBody.doneStatus).toBe(todoData.doneStatus);

    console.log(`✅ TODO с максимальными лимитами создан с ID: ${responseBody.id}`);
  });

  /**
   * Тест #11: Негативный сценарий - слишком длинный title
   */
  test('11 - POST /todos (400) - Ошибка при превышении лимита title', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @create @negative @validation' 
    });

    // === ARRANGE ===
    const todoData = {
      title: 'A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH + 1), // 51 символ (больше лимита)
      description: 'Обычное описание'
    };

    // === ACT ===
    const response = await todoController.createTodo(todoData);

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.BAD_REQUEST);

    // Проверяем что в ответе есть информация об ошибке
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);

    console.log(`✅ Валидация title работает. Ошибки:`, responseBody.errorMessages);
  });

  /**
   * Тест #12: Негативный сценарий - слишком длинное description
   */
  test('12 - POST /todos (400) - Ошибка при превышении лимита description', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @create @negative @validation' 
    });

    // === ARRANGE ===
    const todoData = {
      title: 'Обычный заголовок',
      description: 'C'.repeat(CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH + 1) // 201 символ
    };

    // === ACT ===
    const response = await todoController.createTodo(todoData);

    // === ASSERT ===
    expect(response.status()).toBe(CONFIG.STATUS_CODES.BAD_REQUEST);

    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);

    console.log(`✅ Валидация description работает. Ошибки:`, responseBody.errorMessages);
  });

  /**
   * Тест #15: Негативный сценарий - неизвестное поле
   */
 test('15 - POST /todos (201) - API игнорирует неизвестные поля', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @create @behavior @schema' 
    });

    // === ARRANGE ===
    const todoData = {
      title: 'Задача с неизвестным полем',
      description: 'Описание',
      unknownField: 'Это поле должно быть проигнорировано', // Неизвестное поле
      anotherUnknownField: 12345
    };

    // === ACT ===
    const response = await todoController.createTodo(todoData);

    // === ASSERT ===
    
    // API создает TODO успешно, игнорируя неизвестные поля
    expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    const responseBody = await response.json();
    
    // Проверяем что известные поля сохранились
    expect(responseBody.title).toBe(todoData.title);
    expect(responseBody.description).toBe(todoData.description);
    
    // Проверяем что неизвестные поля НЕ сохранились
    expect(responseBody).not.toHaveProperty('unknownField');
    expect(responseBody).not.toHaveProperty('anotherUnknownField');
    
    // Проверяем стандартную структуру ответа
    expect(responseBody).toHaveProperty('id');
    expect(responseBody).toHaveProperty('doneStatus');

    console.log(`✅ API корректно игнорирует неизвестные поля. TODO создан с ID: ${responseBody.id}`);
    console.log(`📋 Структура ответа:`, JSON.stringify(responseBody, null, 2));
  });
});