import { test, expect } from '@playwright/test';
import { ChallengerController } from '../../../src/api/controllers/challenger.controller.js';
import { TodoController } from '../../../src/api/controllers/todo.controller.js';
import { TodoBuilder } from '../../../src/api/builders/todo.builder.js';
import { CONFIG } from '../../../src/config/config.js';

/**
 * DELETE тесты для TODO API
 * 
 * Официальные DELETE тесты из API Challenges:
 * - 23: DELETE /todos/{id} (200) - Успешное удаление
 * - 58: DELETE /todos/{id} (200) all - Удаление всех TODO
 */
test.describe('TODO API - DELETE тесты', () => {
  let challengerController;
  let todoController;

  test.beforeEach(async ({ request }) => {
    challengerController = new ChallengerController(request);
    todoController = new TodoController(request, challengerController);
    await challengerController.createChallenger();
  });

  /**
   * Тест #23: DELETE /todos/{id} (200) - Успешное удаление TODO
   */
  test('23 - DELETE /todos/{id} (200) - Успешное удаление TODO', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@delete @todos @success @official' 
    });

    // === ARRANGE ===
    // Создаем TODO для удаления
    const todoData = new TodoBuilder()
      .withTitle('Задача для удаления')
      .withDescription('Эта задача будет удалена')
      .asNotDone()
      .build();

    const createResponse = await todoController.createTodo(todoData);
    const createdTodo = await createResponse.json();

    // === ACT ===
    const deleteResponse = await todoController.deleteTodo(createdTodo.id);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 200
    expect(deleteResponse.status()).toBe(CONFIG.STATUS_CODES.OK);

    // 2. Проверяем что TODO действительно удалена
    const checkResponse = await todoController.getTodoById(createdTodo.id);
    expect(checkResponse.status()).toBe(CONFIG.STATUS_CODES.NOT_FOUND);

    console.log(`✅ TODO с ID ${createdTodo.id} успешно удалена`);
  });

  /**
   * Тест #2: DELETE /todos/{id} (404) - Удаление несуществующей TODO
   */
  test('DELETE /todos/{id} (404) - Удаление несуществующей TODO', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@delete @todos @negative @notfound' 
    });

    // === ARRANGE ===
    const nonExistentId = 999999;

    // === ACT ===
    const deleteResponse = await todoController.deleteTodo(nonExistentId);

    // === ASSERT ===
    // 1. HTTP статус код должен быть 404
    expect(deleteResponse.status()).toBe(CONFIG.STATUS_CODES.NOT_FOUND);

    // 2. Проверяем структуру ошибки
    const responseBody = await deleteResponse.json();
    expect(responseBody).toHaveProperty('errorMessages');
    expect(Array.isArray(responseBody.errorMessages)).toBe(true);

    console.log(`✅ DELETE корректно возвращает 404 для несуществующего ID: ${nonExistentId}`);
  });

  /**
   * Тест #3: DELETE /todos/{id} - Проверка что удаленная TODO недоступна в списке
   */
  test('DELETE /todos/{id} - Проверка полного удаления из системы', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@delete @todos @verification' 
    });

    // === ARRANGE ===
    // Создаем несколько TODO
    const todo1Data = new TodoBuilder()
      .withTitle('Первая задача')
      .asNotDone()
      .build();
    
    const todo2Data = new TodoBuilder()
      .withTitle('Вторая задача для удаления')
      .asNotDone() 
      .build();

    const createResponse1 = await todoController.createTodo(todo1Data);
    const createResponse2 = await todoController.createTodo(todo2Data);
    
    const todo1 = await createResponse1.json();
    const todo2 = await createResponse2.json();

    // === ACT ===
    // Удаляем только вторую TODO
    const deleteResponse = await todoController.deleteTodo(todo2.id);

    // === ASSERT ===
    expect(deleteResponse.status()).toBe(CONFIG.STATUS_CODES.OK);

    // Проверяем что первая TODO осталась
    const checkTodo1 = await todoController.getTodoById(todo1.id);
    expect(checkTodo1.status()).toBe(CONFIG.STATUS_CODES.OK);

    // Проверяем что вторая TODO удалена
    const checkTodo2 = await todoController.getTodoById(todo2.id);
    expect(checkTodo2.status()).toBe(CONFIG.STATUS_CODES.NOT_FOUND);

    // Проверяем что удаленной TODO нет в общем списке
    const todosListResponse = await todoController.getAllTodos(); // было getTodos()
    const todosList = await todosListResponse.json();
    
    const deletedTodoInList = todosList.todos.find(todo => todo.id === todo2.id);
    expect(deletedTodoInList).toBeUndefined();

    console.log(`✅ Удаление селективно: TODO ${todo1.id} осталась, TODO ${todo2.id} удалена`);
  });

  /**
   * Тест #58: DELETE /todos/{id} (200) all - Удаление последней TODO
   */
  test('58 - DELETE /todos/{id} (200) all - Удаление всех TODO из системы', async () => {
    test.info().annotations.push({ 
      type: 'tag', 
      description: '@delete @todos @all @challenge58 @official' 
    });

    // === ARRANGE ===
    // Сначала получаем все существующие TODO
    const initialTodosResponse = await todoController.getAllTodos(); // было getTodos()
    const initialTodos = await initialTodosResponse.json();

    console.log(`📊 Начальное количество TODO: ${initialTodos.todos.length}`);

    // === ACT ===
    // Удаляем все TODO по одной
    for (const todo of initialTodos.todos) {
      const deleteResponse = await todoController.deleteTodo(todo.id);
      expect(deleteResponse.status()).toBe(CONFIG.STATUS_CODES.OK);
      console.log(`🗑️ Удалена TODO ${todo.id}: "${todo.title}"`);
    }

    // === ASSERT ===
    // Проверяем что все TODO удалены
    const finalTodosResponse = await todoController.getAllTodos(); // было getTodos()
    const finalTodos = await finalTodosResponse.json();

    expect(finalTodos.todos.length).toBe(0);

    console.log(`✅ Все TODO успешно удалены. Система пустая.`);
    console.log(`📊 Финальное количество TODO: ${finalTodos.todos.length}`);
  });
});