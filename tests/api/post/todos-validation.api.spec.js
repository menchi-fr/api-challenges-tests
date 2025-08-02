import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

test.describe('TODO API - POST Валидация и обновление', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  test('POST /todos - невалидный doneStatus', async () => {
    const invalidTodoData = {
      title: 'Тест с невалидным статусом',
      description: 'Описание',
      doneStatus: 'invalid_status'
    };

    const response = await todoController.createTodo(invalidTodoData);

    expect(response.status()).toBe(400);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);

    const errorMessage = responseBody.errorMessages.join(' ').toLowerCase();
    expect(errorMessage).toContain('donestatus');
  });

  test('POST /todos/{id} - обновление существующей TODO', async () => {
    const originalTodoData = new TodoBuilder()
      .withTitle('Исходная задача')
      .withDescription('Исходное описание')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(originalTodoData);
    expect(createResponse.status()).toBe(201);
    
    const createdTodo = await createResponse.json();
    const todoId = createdTodo.id;

    const updateData = {
      title: 'Обновленная задача',
      description: 'Обновленное описание',
      doneStatus: true
    };

    const response = await todoController.updateTodo(todoId, updateData);

    expect(response.status()).toBe(200);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const updatedTodo = await response.json();
    
    expect(updatedTodo).toHaveProperty('id');
    expect(updatedTodo).toHaveProperty('title');
    expect(updatedTodo).toHaveProperty('description');
    expect(updatedTodo).toHaveProperty('doneStatus');

    expect(updatedTodo.id).toBe(todoId);
    expect(updatedTodo.title).toBe(updateData.title);
    expect(updatedTodo.description).toBe(updateData.description);
    expect(updatedTodo.doneStatus).toBe(updateData.doneStatus);
  });

  test('POST /todos/{id} - обновление несуществующей TODO', async () => {
    const nonExistentId = 999999;
    const updateData = {
      title: 'Попытка обновить несуществующую задачу',
      description: 'Этого не должно произойти',
      doneStatus: true
    };

    const response = await todoController.updateTodo(nonExistentId, updateData);

    expect(response.status()).toBe(404);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);

    const errorMessage = responseBody.errorMessages.join(' ').toLowerCase();
    expect(
      errorMessage.includes('could not find') || 
      errorMessage.includes('no such todo') || 
      errorMessage.includes('not found')
    ).toBe(true);
  });

  test('POST /todos/{id} - частичное обновление', async () => {
    const originalData = new TodoBuilder()
      .withTitle('Исходная задача')
      .withDescription('Исходное описание')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(originalData);
    const createdTodo = await createResponse.json();

    const partialUpdate = {
      title: 'Только новый заголовок'
    };

    const response = await todoController.updateTodo(createdTodo.id, partialUpdate);

    expect(response.status()).toBe(200);
    
    const updatedTodo = await response.json();
    
    expect(updatedTodo.title).toBe(partialUpdate.title);
    expect(updatedTodo.description).toBe(createdTodo.description);
    expect(updatedTodo.doneStatus).toBe(createdTodo.doneStatus);
    expect(updatedTodo.id).toBe(createdTodo.id);
  });
});