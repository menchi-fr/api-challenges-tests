import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

test.describe('TODO API - PUT тесты', () => {
  let challengerController;
  let todoController;
  let createdTodo;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();

    const todoData = new TodoBuilder()
      .withTitle('Исходная задача для PUT')
      .withDescription('Исходное описание')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(todoData);
    createdTodo = await createResponse.json();
  });

  test('PUT /todos/{id} - нельзя создать TODO через PUT', async () => {
    const nonExistentId = 999999;
    const todoData = new TodoBuilder().asValid().build();

    const response = await todoController.replaceTodo(nonExistentId, todoData);

    expect(response.status()).toBe(400);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);
    expect(responseBody.errorMessages.length).toBeGreaterThan(0);
  });

  test('PUT /todos/{id} - полная замена TODO', async () => {
    const newTodoData = {
      title: 'Полностью новый заголовок',
      description: 'Полностью новое описание', 
      doneStatus: true
    };

    const response = await todoController.replaceTodo(createdTodo.id, newTodoData);

    expect(response.status()).toBe(200);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const updatedTodo = await response.json();
    expect(updatedTodo).toHaveProperty('id');
    expect(updatedTodo).toHaveProperty('title');
    expect(updatedTodo).toHaveProperty('description');
    expect(updatedTodo).toHaveProperty('doneStatus');

    expect(updatedTodo.id).toBe(createdTodo.id);
    expect(updatedTodo.title).toBe(newTodoData.title);
    expect(updatedTodo.description).toBe(newTodoData.description);
    expect(updatedTodo.doneStatus).toBe(newTodoData.doneStatus);
  });

  test('PUT /todos/{id} - только обязательные поля', async () => {
    const minimalData = {
      title: 'Только заголовок через PUT'
    };

    const response = await todoController.replaceTodo(createdTodo.id, minimalData);

    expect(response.status()).toBe(200);
    
    const updatedTodo = await response.json();
    expect(updatedTodo.title).toBe(minimalData.title);
    expect(updatedTodo.description).toBe('');
    expect(updatedTodo.doneStatus).toBe(false);
    expect(updatedTodo.id).toBe(createdTodo.id);
  });

  test('PUT /todos/{id} - без обязательного title', async () => {
    const dataWithoutTitle = {
      description: 'Описание без заголовка',
      doneStatus: true
    };

    const response = await todoController.replaceTodo(createdTodo.id, dataWithoutTitle);

    expect(response.status()).toBe(400);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);

    const errorMessage = responseBody.errorMessages.join(' ').toLowerCase();
    expect(errorMessage).toContain('title');
  });

  test('PUT /todos/{id} - ID в payload не совпадает с URL', async () => {
    const differentId = createdTodo.id + 1000;
    const todoDataWithDifferentId = {
      id: differentId,
      title: 'Заголовок с неправильным ID',
      description: 'Описание',
      doneStatus: false
    };

    const response = await todoController.replaceTodo(createdTodo.id, todoDataWithDifferentId);

    expect(response.status()).toBe(400);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);

    const errorMessage = responseBody.errorMessages.join(' ').toLowerCase();
    expect(
      errorMessage.includes('id') && 
      (errorMessage.includes('mismatch') || errorMessage.includes('different') || errorMessage.includes('amend'))
    ).toBe(true);
  });

  test('PUT /todos/{id} - с правильным ID в payload', async () => {
    const todoDataWithCorrectId = {
      id: createdTodo.id,
      title: 'Заголовок с правильным ID',
      description: 'Описание с правильным ID',
      doneStatus: true
    };

    const response = await todoController.replaceTodo(createdTodo.id, todoDataWithCorrectId);

    expect(response.status()).toBe(200);
    
    const updatedTodo = await response.json();
    expect(updatedTodo.id).toBe(createdTodo.id);
    expect(updatedTodo.title).toBe(todoDataWithCorrectId.title);
    expect(updatedTodo.description).toBe(todoDataWithCorrectId.description);
    expect(updatedTodo.doneStatus).toBe(todoDataWithCorrectId.doneStatus);
  });
});