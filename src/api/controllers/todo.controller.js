import { CONFIG } from '../../config/config.js';

/**
 * Контроллер для работы с TODO API
 */
export class TodoController {
  constructor(request, challengerController) {
    this.request = request;
    this.challengerController = challengerController;
  }

  /**
   * Создание новой TODO задачи
   * POST /todos
   */
  async createTodo(todoData) {
    this._ensureChallenger();
    
    const todoPayload = {
      title: todoData.title,
      description: todoData.description || '',
      doneStatus: todoData.doneStatus !== undefined ? todoData.doneStatus : false
    };

    console.log(`Создаем TODO: "${todoPayload.title}"`);

    const response = await this.request.post(CONFIG.ENDPOINTS.TODOS, {
      headers: this._getDefaultHeaders(),
      data: todoPayload
    });

    console.log(`TODO создан. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение всех TODO задач
   * GET /todos
   */
  async getAllTodos() {
    this._ensureChallenger();
    
    console.log('Получаем все TODO задачи...');

    const response = await this.request.get(CONFIG.ENDPOINTS.TODOS, {
      headers: this._getDefaultHeaders()
    });

    console.log(`Получен список TODO. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение TODO задач с фильтрацией
   * GET /todos?doneStatus=true/false
   */
  async getTodosWithFilter(doneStatus) {
    this._ensureChallenger();
    
    console.log(`Фильтруем TODO по статусу: ${doneStatus}`);

    const response = await this.request.get(CONFIG.ENDPOINTS.TODOS, {
      headers: this._getDefaultHeaders(),
      params: {
        doneStatus: doneStatus.toString()
      }
    });

    console.log(`Получен отфильтрованный список. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение конкретной TODO задачи по ID
   * GET /todos/{id}
   */
  async getTodoById(id) {
    this._ensureChallenger();
    
    console.log(`Получаем TODO с ID: ${id}`);

    const response = await this.request.get(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()), 
      {
        headers: this._getDefaultHeaders()
      }
    );

    console.log(`TODO получен. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Частичное обновление TODO задачи
   * POST /todos/{id}
   */
  async updateTodo(id, updateData) {
    this._ensureChallenger();
    
    console.log(`Обновляем TODO ${id}:`, updateData);

    const response = await this.request.post(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()),
      {
        headers: this._getDefaultHeaders(),
        data: updateData
      }
    );

    console.log(`TODO обновлен. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Полная замена TODO задачи
   * PUT /todos/{id}
   */
  async replaceTodo(id, todoData) {
    this._ensureChallenger();
    
    console.log(`Заменяем TODO ${id}:`, todoData);

    const response = await this.request.put(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()),
      {
        headers: this._getDefaultHeaders(),
        data: todoData
      }
    );

    console.log(`TODO заменен. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Частичное обновление TODO задачи через PATCH
   * PATCH /todos/{id}
   */
  async patchTodo(id, patchData) {
    this._ensureChallenger();
    
    console.log(`PATCH обновление TODO ${id}:`, patchData);

    const response = await this.request.patch(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()),
      {
        headers: this._getDefaultHeaders(),
        data: patchData
      }
    );

    console.log(`TODO обновлен через PATCH. Статус: ${response.status()}`);
    return response;
  }

  /**
   * PATCH обновление только заголовка
   */
  async patchTodoTitle(id, newTitle) {
    return this.patchTodo(id, { title: newTitle });
  }

  /**
   * PATCH обновление только статуса выполнения
   */
  async patchTodoStatus(id, doneStatus) {
    return this.patchTodo(id, { doneStatus });
  }

  /**
   * PATCH обновление только описания
   */
  async patchTodoDescription(id, newDescription) {
    return this.patchTodo(id, { description: newDescription });
  }

  /**
   * Удаление TODO задачи
   * DELETE /todos/{id}
   */
  async deleteTodo(id) {
    this._ensureChallenger();
    
    console.log(`Удаляем TODO с ID: ${id}`);

    const response = await this.request.delete(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()),
      {
        headers: this._getDefaultHeaders()
      }
    );

    console.log(`TODO удален. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение заголовка OPTIONS для /todos
   * OPTIONS /todos
   */
  async getTodosOptions() {
    this._ensureChallenger();
    
    console.log('Проверяем поддерживаемые методы для /todos...');

    const response = await this.request.fetch(CONFIG.ENDPOINTS.TODOS, {
      method: CONFIG.METHODS.OPTIONS,
      headers: this._getDefaultHeaders()
    });

    console.log(`OPTIONS получен. Статус: ${response.status()}`);
    return response;
  }

  /**
   * HEAD запрос для /todos
   * HEAD /todos
   */
  async getTodosHead() {
    this._ensureChallenger();
    
    console.log('Выполняем HEAD запрос к /todos...');

    const response = await this.request.fetch(CONFIG.ENDPOINTS.TODOS, {
      method: CONFIG.METHODS.HEAD,
      headers: this._getDefaultHeaders()
    });

    console.log(`HEAD выполнен. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение стандартных заголовков для запросов
   */
  _getDefaultHeaders() {
    return {
      [CONFIG.HEADERS.CHALLENGER]: this.challengerController.getChallengerToken(),
      [CONFIG.HEADERS.CONTENT_TYPE]: CONFIG.CONTENT_TYPES.JSON,
      [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON
    };
  }

  /**
   * Проверка, что challenger зарегистрирован
   */
  _ensureChallenger() {
    const token = this.challengerController.getChallengerToken();
    if (!token) {
      throw new Error('Challenger не зарегистрирован! Сначала вызовите challengerController.createChallenger()');
    }
  }

  /**
   * Валидация данных TODO перед отправкой
   */
  _validateTodoData(todoData) {
    const errors = [];

    if (!todoData.title || todoData.title.trim() === '') {
      errors.push('Title обязателен и не может быть пустым');
    }

    if (todoData.title && todoData.title.length > CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH) {
      errors.push(`Title не может быть длиннее ${CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH} символов`);
    }

    if (todoData.description && todoData.description.length > CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH) {
      errors.push(`Description не может быть длиннее ${CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH} символов`);
    }

    return errors;
  }

  /**
   * Создание TODO с валидацией
   */
  async createTodoWithValidation(todoData) {
    const errors = this._validateTodoData(todoData);
    if (errors.length > 0) {
      throw new Error(`Ошибки валидации: ${errors.join(', ')}`);
    }
    return this.createTodo(todoData);
  }

  /**
   * Ожидание пока TODO не будет создан и возврат его данных
   */
  async createTodoAndGetData(todoData) {
    const response = await this.createTodo(todoData);
    if (response.status() !== CONFIG.STATUS_CODES.CREATED) {
      throw new Error(`Не удалось создать TODO. Статус: ${response.status()}`);
    }
    return response.json();
  }
}