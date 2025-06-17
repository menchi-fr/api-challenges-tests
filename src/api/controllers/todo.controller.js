import { CONFIG } from '../../config/config.js';

/**
 * Контроллер для работы с TODO API
 * 
 * Инкапсулирует всю логику работы с задачами:
 * - CRUD операции (Create, Read, Update, Delete)
 * - Фильтрация и поиск
 * - Валидация данных
 * - Обработка ошибок
 */
export class TodoController {
  constructor(request, challengerController) {
    this.request = request;
    this.challengerController = challengerController;
  }

  /**
   * Создание новой TODO задачи
   * POST /todos
   * 
   * @param {Object} todoData - данные задачи
   * @param {string} todoData.title - заголовок (обязательно)
   * @param {string} [todoData.description] - описание (опционально)
   * @param {boolean} [todoData.doneStatus=false] - статус выполнения
   * @returns {Promise<Response>}
   */
  async createTodo(todoData) {
    this._ensureChallenger();
    
    // Подготавливаем данные с значениями по умолчанию
    const todoPayload = {
      title: todoData.title,
      description: todoData.description || '',
      doneStatus: todoData.doneStatus !== undefined ? todoData.doneStatus : false
    };

    console.log(`📝 Создаем TODO: "${todoPayload.title}"`);

    const response = await this.request.post(CONFIG.ENDPOINTS.TODOS, {
      headers: this._getDefaultHeaders(),
      data: todoPayload
    });

    console.log(`✅ TODO создан. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение всех TODO задач
   * GET /todos
   * 
   * @returns {Promise<Response>}
   */
  async getAllTodos() {
    this._ensureChallenger();
    
    console.log('📋 Получаем все TODO задачи...');

    const response = await this.request.get(CONFIG.ENDPOINTS.TODOS, {
      headers: this._getDefaultHeaders()
    });

    console.log(`✅ Получен список TODO. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение TODO задач с фильтрацией
   * GET /todos?doneStatus=true/false
   * 
   * @param {boolean} doneStatus - фильтр по статусу выполнения
   * @returns {Promise<Response>}
   */
  async getTodosWithFilter(doneStatus) {
    this._ensureChallenger();
    
    console.log(`🔍 Фильтруем TODO по статусу: ${doneStatus}`);

    const response = await this.request.get(CONFIG.ENDPOINTS.TODOS, {
      headers: this._getDefaultHeaders(),
      params: {
        doneStatus: doneStatus.toString()
      }
    });

    console.log(`✅ Получен отфильтрованный список. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение конкретной TODO задачи по ID
   * GET /todos/{id}
   * 
   * @param {number|string} id - ID задачи
   * @returns {Promise<Response>}
   */
  async getTodoById(id) {
    this._ensureChallenger();
    
    console.log(`🔍 Получаем TODO с ID: ${id}`);

    const response = await this.request.get(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()), 
      {
        headers: this._getDefaultHeaders()
      }
    );

    console.log(`✅ TODO получен. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Частичное обновление TODO задачи
   * POST /todos/{id}
   * 
   * Позволяет обновить только некоторые поля, не затрагивая остальные.
   * 
   * @param {number|string} id - ID задачи
   * @param {Object} updateData - данные для обновления
   * @returns {Promise<Response>}
   */
  async updateTodo(id, updateData) {
    this._ensureChallenger();
    
    console.log(`✏️ Обновляем TODO ${id}:`, updateData);

    const response = await this.request.post(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()),
      {
        headers: this._getDefaultHeaders(),
        data: updateData
      }
    );

    console.log(`✅ TODO обновлен. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Полная замена TODO задачи
   * PUT /todos/{id}
   * 
   * Заменяет всю задачу новыми данными. Все поля должны быть переданы.
   * 
   * @param {number|string} id - ID задачи
   * @param {Object} todoData - полные данные задачи
   * @param {string} todoData.title - заголовок (обязательно)
   * @param {string} [todoData.description] - описание
   * @param {boolean} [todoData.doneStatus] - статус выполнения
   * @returns {Promise<Response>}
   */
  async replaceTodo(id, todoData) {
    this._ensureChallenger();
    
    console.log(`🔄 Заменяем TODO ${id}:`, todoData);

    const response = await this.request.put(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()),
      {
        headers: this._getDefaultHeaders(),
        data: todoData
      }
    );

    console.log(`✅ TODO заменен. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Частичное обновление TODO задачи через PATCH
   * PATCH /todos/{id}
   * 
   * PATCH используется для частичного обновления ресурса.
   * В отличие от PUT, PATCH не требует передачи всех полей.
   * 
   * @param {number|string} id - ID задачи
   * @param {Object} patchData - данные для частичного обновления
   * @returns {Promise<Response>}
   */
  async patchTodo(id, patchData) {
    this._ensureChallenger();
    
    console.log(`🔧 PATCH обновление TODO ${id}:`, patchData);

    const response = await this.request.patch(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()),
      {
        headers: this._getDefaultHeaders(),
        data: patchData
      }
    );

    console.log(`✅ TODO обновлен через PATCH. Статус: ${response.status()}`);
    return response;
  }

  /**
   * PATCH обновление только заголовка
   * @param {number|string} id - ID задачи
   * @param {string} newTitle - новый заголовок
   * @returns {Promise<Response>}
   */
  async patchTodoTitle(id, newTitle) {
    return this.patchTodo(id, { title: newTitle });
  }

  /**
   * PATCH обновление только статуса выполнения
   * @param {number|string} id - ID задачи
   * @param {boolean} doneStatus - новый статус
   * @returns {Promise<Response>}
   */
  async patchTodoStatus(id, doneStatus) {
    return this.patchTodo(id, { doneStatus });
  }

  /**
   * PATCH обновление только описания
   * @param {number|string} id - ID задачи
   * @param {string} newDescription - новое описание
   * @returns {Promise<Response>}
   */
  async patchTodoDescription(id, newDescription) {
    return this.patchTodo(id, { description: newDescription });
  }

  /**
   * Удаление TODO задачи
   * DELETE /todos/{id}
   * 
   * @param {number|string} id - ID задачи
   * @returns {Promise<Response>}
   */
  async deleteTodo(id) {
    this._ensureChallenger();
    
    console.log(`🗑️ Удаляем TODO с ID: ${id}`);

    const response = await this.request.delete(
      CONFIG.ENDPOINTS.TODO_BY_ID.replace('{id}', id.toString()),
      {
        headers: this._getDefaultHeaders()
      }
    );

    console.log(`✅ TODO удален. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение заголовка OPTIONS для /todos
   * OPTIONS /todos
   * 
   * Показывает какие HTTP методы поддерживаются для эндпоинта.
   * 
   * @returns {Promise<Response>}
   */
  async getTodosOptions() {
    this._ensureChallenger();
    
    console.log('❓ Проверяем поддерживаемые методы для /todos...');

    const response = await this.request.fetch(CONFIG.ENDPOINTS.TODOS, {
      method: CONFIG.METHODS.OPTIONS,
      headers: this._getDefaultHeaders()
    });

    console.log(`✅ OPTIONS получен. Статус: ${response.status()}`);
    return response;
  }

  /**
   * HEAD запрос для /todos
   * HEAD /todos
   * 
   * Получает только заголовки без тела ответа.
   * 
   * @returns {Promise<Response>}
   */
  async getTodosHead() {
    this._ensureChallenger();
    
    console.log('🗂️ Выполняем HEAD запрос к /todos...');

    const response = await this.request.fetch(CONFIG.ENDPOINTS.TODOS, {
      method: CONFIG.METHODS.HEAD,
      headers: this._getDefaultHeaders()
    });

    console.log(`✅ HEAD выполнен. Статус: ${response.status()}`);
    return response;
  }

  // === ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ ===

  /**
   * Получение стандартных заголовков для запросов
   * @private
   * @returns {Object}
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
   * @private
   */
  _ensureChallenger() {
    const token = this.challengerController.getChallengerToken();
    if (!token) {
      throw new Error('❌ Challenger не зарегистрирован! Сначала вызовите challengerController.createChallenger()');
    }
  }

  /**
   * Валидация данных TODO перед отправкой
   * @private
   * @param {Object} todoData 
   * @returns {Object} ошибки валидации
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

  // === УТИЛИТНЫЕ МЕТОДЫ ===

  /**
   * Создание TODO с валидацией
   * @param {Object} todoData 
   * @returns {Promise<Response>}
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
   * @param {Object} todoData 
   * @returns {Promise<Object>} созданный TODO объект
   */
  async createTodoAndGetData(todoData) {
    const response = await this.createTodo(todoData);
    if (response.status() !== CONFIG.STATUS_CODES.CREATED) {
      throw new Error(`Не удалось создать TODO. Статус: ${response.status()}`);
    }
    return response.json();
  }
}