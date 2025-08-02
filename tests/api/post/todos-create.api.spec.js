import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { CONFIG } from '../../../src/config/config.js';

test.describe('TODO API - Создание задач (POST)', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  test('POST /todos - создание простой TODO задачи', async () => {
    const todoData = {
      title: 'Моя первая задача',
      description: 'Описание первой задачи',
      doneStatus: false
    };

    const response = await todoController.createTodo(todoData);

    expect(response.status()).toBe(201);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('id');
    expect(responseBody).toHaveProperty('title');
    expect(responseBody).toHaveProperty('description');
    expect(responseBody).toHaveProperty('doneStatus');

    expect(responseBody.title).toBe(todoData.title);
    expect(responseBody.description).toBe(todoData.description);
    expect(responseBody.doneStatus).toBe(todoData.doneStatus);

    expect(typeof responseBody.id).toBe('number');
    expect(responseBody.id).toBeGreaterThan(0);
  });

  test('POST /todos - создание с максимальными лимитами', async () => {
    const todoData = {
      title: 'A'.repeat(50),
      description: 'B'.repeat(200),
      doneStatus: true
    };

    const response = await todoController.createTodo(todoData);

    expect(response.status()).toBe(201);
    
    const responseBody = await response.json();
    expect(responseBody.title).toBe(todoData.title);
    expect(responseBody.description).toBe(todoData.description);
    expect(responseBody.doneStatus).toBe(todoData.doneStatus);
  });

  test('POST /todos - ошибка при превышении лимита title', async () => {
    const todoData = {
      title: 'A'.repeat(51),
      description: 'Обычное описание'
    };

    const response = await todoController.createTodo(todoData);

    expect(response.status()).toBe(400);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);
  });

  test('POST /todos - ошибка при превышении лимита description', async () => {
    const todoData = {
      title: 'Обычный заголовок',
      description: 'C'.repeat(201)
    };

    const response = await todoController.createTodo(todoData);

    expect(response.status()).toBe(400);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);
  });

  test('POST /todos - API игнорирует неизвестные поля', async () => {
    const todoData = {
      title: 'Задача с неизвестным полем',
      description: 'Описание',
      unknownField: 'Это поле должно быть проигнорировано',
      anotherUnknownField: 12345
    };

    const response = await todoController.createTodo(todoData);

    expect(response.status()).toBe(201);
    
    const responseBody = await response.json();
    
    expect(responseBody.title).toBe(todoData.title);
    expect(responseBody.description).toBe(todoData.description);
    
    expect(responseBody).not.toHaveProperty('unknownField');
    expect(responseBody).not.toHaveProperty('anotherUnknownField');
    
    expect(responseBody).toHaveProperty('id');
    expect(responseBody).toHaveProperty('doneStatus');
  });
});