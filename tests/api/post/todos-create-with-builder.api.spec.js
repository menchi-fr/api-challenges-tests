import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

test.describe('TODO API - Создание с TodoBuilder', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  test('Создание простой TODO через Builder', async () => {
    const todoData = new TodoBuilder()
      .withTitle('Моя задача через Builder')
      .withDescription('Описание через Builder')
      .asNotDone()
      .build();

    const response = await todoController.createTodo(todoData);

    expect(response.status()).toBe(201);
    
    const responseBody = await response.json();
    expect(responseBody.title).toBe('Моя задача через Builder');
    expect(responseBody.description).toBe('Описание через Builder');
    expect(responseBody.doneStatus).toBe(false);
  });

  test('Создание TODO с готовыми шаблонами', async () => {
    const validTodo = new TodoBuilder().asValid().build();
    const minimalTodo = new TodoBuilder().asMinimal().build();
    const maximalTodo = new TodoBuilder().asMaximal().build();

    const responses = await Promise.all([
      todoController.createTodo(validTodo),
      todoController.createTodo(minimalTodo),
      todoController.createTodo(maximalTodo)
    ]);

    responses.forEach(response => {
      expect(response.status()).toBe(201);
    });
  });

  test('Создание случайных TODO через Builder', async () => {
    const randomTodos = [
      new TodoBuilder().asRandom().build(),
      new TodoBuilder().withRandomTitle().withDescription('Фиксированное описание').build(),
      TodoBuilder.createRandom()
    ];

    for (const todoData of randomTodos) {
      const response = await todoController.createTodo(todoData);
      expect(response.status()).toBe(201);
    }
  });

  test('Негативные тесты через Builder', async () => {
    const tooLongTitleTodo = new TodoBuilder()
      .withTooLongTitle()
      .withDescription('Нормальное описание')
      .build();

    const response1 = await todoController.createTodo(tooLongTitleTodo);
    expect(response1.status()).toBe(400);

    const tooLongDescTodo = new TodoBuilder()
      .withTitle('Нормальный заголовок')
      .withTooLongDescription()
      .build();

    const response2 = await todoController.createTodo(tooLongDescTodo);
    expect(response2.status()).toBe(400);
  });

  test('Тестирование граничных значений', async () => {
    const boundaryTodo = new TodoBuilder()
      .withBoundaryTitle()
      .withBoundaryDescription()
      .build();

    const response1 = await todoController.createTodo(boundaryTodo);
    expect(response1.status()).toBe(201);

    const almostMaxTodo = new TodoBuilder()
      .withAlmostMaxTitle()
      .withDescription('Короткое описание')
      .build();

    const response2 = await todoController.createTodo(almostMaxTodo);
    expect(response2.status()).toBe(201);
  });

  test('TODO с специальными символами', async () => {
    const specialTodo = new TodoBuilder()
      .withSpecialCharactersTitle()
      .withDescription('Описание с символами: !@#$%')
      .build();

    const response1 = await todoController.createTodo(specialTodo);
    expect(response1.status()).toBe(201);

    const emojiTodo = new TodoBuilder()
      .withEmojiTitle()
      .withDescription('Описание с эмодзи')
      .build();

    const response2 = await todoController.createTodo(emojiTodo);
    expect(response2.status()).toBe(201);

    const multiLangTodo = new TodoBuilder()
      .withMultiLanguageTitle()
      .withDescription('Многоязычное описание')
      .build();

    const response3 = await todoController.createTodo(multiLangTodo);
    expect(response3.status()).toBe(201);
  });

  test('Клонирование и вариации через Builder', async () => {
    const baseBuilder = new TodoBuilder()
      .withTitle('Базовая задача')
      .withDescription('Базовое описание');

    const todoNotDone = baseBuilder.clone().asNotDone().build();
    const todoDone = baseBuilder.clone().asDone().build();
    const todoWithEmoji = baseBuilder.clone()
      .withTitle('Базовая задача')
      .build();

    const responses = await Promise.all([
      todoController.createTodo(todoNotDone),
      todoController.createTodo(todoDone), 
      todoController.createTodo(todoWithEmoji)
    ]);

    responses.forEach(response => {
      expect(response.status()).toBe(201);
    });
  });
});