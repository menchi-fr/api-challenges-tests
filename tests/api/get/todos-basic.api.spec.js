import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

test.describe('TODO API - GET тесты', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  test('GET /todos - получение всех TODO', async () => {
    const response = await todoController.getAllTodos();

    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('todos');
    expect(Array.isArray(body.todos)).toBe(true);
  });

  test('GET /todos/{id} - получение TODO по ID', async () => {
    // создаем TODO
    const todoData = new TodoBuilder()
      .withTitle('Тестовая задача')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(todoData);
    const createdTodo = await createResponse.json();

    // получаем TODO по ID
    const response = await todoController.getTodoById(createdTodo.id);

    expect(response.status()).toBe(200);
    
    const responseBody = await response.json();
    const todo = responseBody.todos[0];
    expect(todo.id).toBe(createdTodo.id);
    expect(todo.title).toBe(todoData.title);
  });

  test('GET /todos/{id} - TODO не существует', async () => {
    const response = await todoController.getTodoById(999999);

    expect(response.status()).toBe(404);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
  });

  test('GET /todos with filter - фильтрация по статусу', async () => {
    // создаем завершенную задачу
    const completedTodo = new TodoBuilder()
      .withTitle('Завершенная задача')
      .asDone()
      .build();

    // создаем незавершенную задачу  
    const incompleteTodo = new TodoBuilder()
      .withTitle('Незавершенная задача')
      .asNotDone()
      .build();

    await todoController.createTodo(completedTodo);
    await todoController.createTodo(incompleteTodo);

    // проверяем фильтр для завершенных
    const completedResponse = await todoController.getTodosWithFilter(true);
    expect(completedResponse.status()).toBe(200);

    const completedBody = await completedResponse.json();
    completedBody.todos.forEach(todo => {
      expect(todo.doneStatus).toBe(true);
    });

    // проверяем фильтр для незавершенных
    const incompleteResponse = await todoController.getTodosWithFilter(false);
    expect(incompleteResponse.status()).toBe(200);

    const incompleteBody = await incompleteResponse.json();
    incompleteBody.todos.forEach(todo => {
      expect(todo.doneStatus).toBe(false);
    });
  });

  test('GET /todo - неправильный эндпоинт', async ({ request }) => {
    const response = await request.get('/todo', {
      headers: {
        'x-challenger': challengerController.getChallengerToken(),
        'Accept': 'application/json',
      }
    });

    expect(response.status()).toBe(404);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
  });
});