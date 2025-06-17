import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * Тесты создания TODO с использованием TodoBuilder
 * 
 * Демонстрируем как Builder упрощает создание тестовых данных
 * и делает тесты более читаемыми.
 */
test.describe('TODO API - Создание с TodoBuilder', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  /**
   * Простое создание TODO с Builder
   */
  test('Создание простой TODO через Builder', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @builder @simple' 
    });

    // БЫЛО (без Builder):
    // const todoData = {
    //   title: 'Моя задача',
    //   description: 'Описание',
    //   doneStatus: false
    // };

    // СТАЛО (с Builder):
    const todoData = new TodoBuilder()
      .withTitle('Моя задача через Builder')
      .withDescription('Описание через Builder')
      .asNotDone()
      .build();

    const response = await todoController.createTodo(todoData);

    expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);
    
    const responseBody = await response.json();
    expect(responseBody.title).toBe('Моя задача через Builder');
    expect(responseBody.description).toBe('Описание через Builder');
    expect(responseBody.doneStatus).toBe(false);

    console.log(`✅ TODO создан через Builder с ID: ${responseBody.id}`);
  });

  /**
   * Создание TODO с использованием готовых шаблонов
   */
  test('Создание TODO с готовыми шаблонами', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @builder @templates' 
    });

    // Тестируем разные шаблоны
    const validTodo = new TodoBuilder().asValid().build();
    const minimalTodo = new TodoBuilder().asMinimal().build();
    const maximalTodo = new TodoBuilder().asMaximal().build();

    // Создаем все три TODO
    const responses = await Promise.all([
      todoController.createTodo(validTodo),
      todoController.createTodo(minimalTodo),
      todoController.createTodo(maximalTodo)
    ]);

    // Проверяем что все созданы успешно
    responses.forEach(response => {
      expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);
    });

    console.log('✅ Все шаблоны TODO созданы успешно');
  });

  /**
   * Создание случайных TODO
   */
  test('Создание случайных TODO через Builder', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @builder @random' 
    });

    // Создаем несколько случайных TODO
    const randomTodos = [
      new TodoBuilder().asRandom().build(),
      new TodoBuilder().withRandomTitle().withDescription('Фиксированное описание').build(),
      TodoBuilder.createRandom() // Статический метод
    ];

    for (const todoData of randomTodos) {
      const response = await todoController.createTodo(todoData);
      expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);
      
      const responseBody = await response.json();
      console.log(`✅ Случайная TODO: "${responseBody.title}"`);
    }
  });

  /**
   * Негативные тесты с Builder
   */
  test('Негативные тесты через Builder', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @builder @negative' 
    });

    // Тест с слишком длинным заголовком
    const tooLongTitleTodo = new TodoBuilder()
      .withTooLongTitle()
      .withDescription('Нормальное описание')
      .build();

    const response1 = await todoController.createTodo(tooLongTitleTodo);
    expect(response1.status()).toBe(CONFIG.STATUS_CODES.BAD_REQUEST);

    // Тест с слишком длинным описанием  
    const tooLongDescTodo = new TodoBuilder()
      .withTitle('Нормальный заголовок')
      .withTooLongDescription()
      .build();

    const response2 = await todoController.createTodo(tooLongDescTodo);
    expect(response2.status()).toBe(CONFIG.STATUS_CODES.BAD_REQUEST);

    console.log('✅ Негативные сценарии работают корректно');
  });

  /**
   * Граничные случаи с Builder
   */
  test('Тестирование граничных значений', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @builder @boundary' 
    });

    // Ровно на границе лимита (должно проходить)
    const boundaryTodo = new TodoBuilder()
      .withBoundaryTitle()        // Ровно 50 символов
      .withBoundaryDescription()  // Ровно 200 символов
      .build();

    const response1 = await todoController.createTodo(boundaryTodo);
    expect(response1.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    // На 1 символ меньше лимита (должно проходить)
    const almostMaxTodo = new TodoBuilder()
      .withAlmostMaxTitle()       // 49 символов
      .withDescription('Короткое описание')
      .build();

    const response2 = await todoController.createTodo(almostMaxTodo);
    expect(response2.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    console.log('✅ Граничные значения обработаны корректно');
  });

  /**
   * Специальные символы и кодировки
   */
  test('TODO с специальными символами', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @builder @encoding' 
    });

    // Специальные символы
    const specialTodo = new TodoBuilder()
      .withSpecialCharactersTitle()
      .withDescription('Описание с символами: !@#$%')
      .build();

    const response1 = await todoController.createTodo(specialTodo);
    expect(response1.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    // Эмодзи
    const emojiTodo = new TodoBuilder()
      .withEmojiTitle()
      .withDescription('Описание с эмодзи 🎉')
      .build();

    const response2 = await todoController.createTodo(emojiTodo);
    expect(response2.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    // Многоязычность
    const multiLangTodo = new TodoBuilder()
      .withMultiLanguageTitle()
      .withDescription('Многоязычное описание')
      .build();

    const response3 = await todoController.createTodo(multiLangTodo);
    expect(response3.status()).toBe(CONFIG.STATUS_CODES.CREATED);

    console.log('✅ Специальные символы и кодировки поддерживаются');
  });

  /**
   * Демонстрация клонирования Builder
   */
  test('Клонирование и вариации через Builder', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@post @todos @builder @cloning' 
    });

    // Создаем базовый template
    const baseBuilder = new TodoBuilder()
      .withTitle('Базовая задача')
      .withDescription('Базовое описание');

    // Создаем вариации на основе базового
    const todoNotDone = baseBuilder.clone().asNotDone().build();
    const todoDone = baseBuilder.clone().asDone().build();
    const todoWithEmoji = baseBuilder.clone()
      .withTitle('Базовая задача 🚀')
      .build();

    // Создаем все TODO
    const responses = await Promise.all([
      todoController.createTodo(todoNotDone),
      todoController.createTodo(todoDone), 
      todoController.createTodo(todoWithEmoji)
    ]);

    // Проверяем результаты
    responses.forEach(response => {
      expect(response.status()).toBe(CONFIG.STATUS_CODES.CREATED);
    });

    console.log('✅ Клонирование Builder работает корректно');
  });
});