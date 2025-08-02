import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

test.describe('TODO API - Content-Type тесты', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  test('POST /todos XML - отправка XML данных', async ({ request }) => {
    const xmlData = `<?xml version="1.0" encoding="UTF-8"?>
    <todo>
      <title>XML задача</title>
      <description>Описание XML задачи</description>
      <doneStatus>false</doneStatus>
    </todo>`;

    const response = await request.post('/todos', {
      headers: {
        'x-challenger': challengerController.getChallengerToken(),
        'Content-Type': 'application/xml',
        'Accept': 'application/xml',
      },
      data: xmlData
    });

    expect(response.status()).toBe(201);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/xml');

    const responseText = await response.text();
    expect(responseText).toContain('<todo>');
    expect(responseText).toContain('<title>XML задача</title>');
  });

  test('POST /todos JSON - отправка JSON данных', async () => {
    const todoData = new TodoBuilder()
      .withTitle('JSON задача')
      .withDescription('Описание JSON задачи')
      .asNotDone()
      .build();

    const response = await todoController.createTodo(todoData);

    expect(response.status()).toBe(201);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const responseBody = await response.json();
    expect(responseBody.title).toBe('JSON задача');
  });

  test('POST /todos - неподдерживаемый Content-Type', async ({ request }) => {
    const todoData = new TodoBuilder().asValid().build();

    const response = await request.post('/todos', {
      headers: {
        'x-challenger': challengerController.getChallengerToken(),
        'Content-Type': 'application/unsupported',
        'Accept': 'application/json',
      },
      data: JSON.stringify(todoData)
    });

    expect(response.status()).toBe(415);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('errorMessages');
  });

  test('POST XML получить JSON - смешанные форматы', async ({ request }) => {
    const xmlData = `<?xml version="1.0" encoding="UTF-8"?>
    <todo>
      <title>XML to JSON</title>
      <description>Отправляем XML, получаем JSON</description>
      <doneStatus>true</doneStatus>
    </todo>`;

    const response = await request.post('/todos', {
      headers: {
        'x-challenger': challengerController.getChallengerToken(),
        'Content-Type': 'application/xml',
        'Accept': 'application/json',
      },
      data: xmlData
    });

    expect(response.status()).toBe(201);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const responseBody = await response.json();
    expect(responseBody.title).toBe('XML to JSON');
  });

  test('POST JSON получить XML - обратная конверсия', async ({ request }) => {
    const todoData = new TodoBuilder()
      .withTitle('JSON to XML')
      .withDescription('Отправляем JSON, получаем XML')
      .asDone()
      .build();

    const response = await request.post('/todos', {
      headers: {
        'x-challenger': challengerController.getChallengerToken(),
        'Content-Type': 'application/json',
        'Accept': 'application/xml',
      },
      data: JSON.stringify(todoData)
    });

    expect(response.status()).toBe(201);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/xml');

    const responseText = await response.text();
    expect(responseText).toContain('<todo>');
    expect(responseText).toContain('<title>JSON to XML</title>');
  });
});