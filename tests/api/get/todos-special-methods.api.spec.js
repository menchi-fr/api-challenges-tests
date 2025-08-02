import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

test.describe('TODO API - Специальные HTTP методы', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();

    const todoData = new TodoBuilder()
      .withTitle('Тестовая задача')
      .asNotDone()
      .build();
    
    await todoController.createTodo(todoData);
  });

  test('HEAD /todos - получение заголовков', async () => {
    const response = await todoController.getTodosHead();

    expect(response.status()).toBe(200);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const responseText = await response.text();
    expect(responseText).toBe('');
  });

  test('OPTIONS /todos - поддерживаемые методы', async () => {
    const response = await todoController.getTodosOptions();

    expect(response.status()).toBe(200);
    
    const allowHeader = response.headers()['allow'];
    expect(allowHeader).toBeTruthy();
    
    const allowedMethods = allowHeader.toUpperCase();
    expect(allowedMethods).toContain('GET');
    expect(allowedMethods).toContain('POST');
    expect(allowedMethods).toContain('HEAD');
    expect(allowedMethods).toContain('OPTIONS');
  });

  test('GET /todos XML - получение в XML формате', async ({ request }) => {
    const response = await request.get('/todos', {
      headers: {
        'x-challenger': challengerController.getChallengerToken(),
        'Accept': 'application/xml',
      }
    });

    expect(response.status()).toBe(200);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/xml');

    const responseText = await response.text();
    expect(responseText).toContain('<todos>');
    expect(responseText).toContain('</todos>');
    expect(responseText).toContain('<todo>');
    expect(responseText).toContain('<title>');
  });
});