import { faker } from '@faker-js/faker';
import { CONFIG } from '../../config/config.js';

/**
 * Builder для создания TODO объектов в тестах
 * 
 * Позволяет гибко создавать TODO с различными наборами свойств
 * и предоставляет удобные методы для тестирования граничных случаев.
 */
export class TodoBuilder {
  constructor() {
    // Инициализируем с дефолтными значениями
    this.todo = {
      title: '',
      description: '',
      doneStatus: false
    };
  }

  // === ОСНОВНЫЕ МЕТОДЫ ПОСТРОЕНИЯ ===

  /**
   * Устанавливает заголовок TODO
   * @param {string} title - заголовок задачи
   * @returns {TodoBuilder} - для цепочки методов
   */
  withTitle(title) {
    this.todo.title = title;
    return this;
  }

  /**
   * Устанавливает описание TODO
   * @param {string} description - описание задачи
   * @returns {TodoBuilder}
   */
  withDescription(description) {
    this.todo.description = description;
    return this;
  }

  /**
   * Устанавливает статус выполнения
   * @param {boolean} doneStatus - статус (true/false)
   * @returns {TodoBuilder}
   */
  withDoneStatus(doneStatus) {
    this.todo.doneStatus = doneStatus;
    return this;
  }

  /**
   * Помечает задачу как выполненную
   * @returns {TodoBuilder}
   */
  asDone() {
    this.todo.doneStatus = true;
    return this;
  }

  /**
   * Помечает задачу как невыполненную
   * @returns {TodoBuilder}
   */
  asNotDone() {
    this.todo.doneStatus = false;
    return this;
  }

  // === МЕТОДЫ С FAKER (СЛУЧАЙНЫЕ ДАННЫЕ) ===

  /**
   * Генерирует случайный заголовок
   * @returns {TodoBuilder}
   */
  withRandomTitle() {
    this.todo.title = faker.lorem.words({ min: 1, max: 5 });
    return this;
  }

  /**
   * Генерирует случайное описание
   * @returns {TodoBuilder}
   */
  withRandomDescription() {
    this.todo.description = faker.lorem.sentence({ min: 5, max: 15 });
    return this;
  }

  /**
   * Генерирует случайный статус
   * @returns {TodoBuilder}
   */
  withRandomDoneStatus() {
    this.todo.doneStatus = faker.datatype.boolean();
    return this;
  }

  /**
   * Создает полностью случайную TODO
   * @returns {TodoBuilder}
   */
  asRandom() {
    return this
      .withRandomTitle()
      .withRandomDescription()
      .withRandomDoneStatus();
  }

  // === ПРЕДУСТАНОВЛЕННЫЕ ШАБЛОНЫ ===

  /**
   * Создает простую валидную TODO для позитивных тестов
   * @returns {TodoBuilder}
   */
  asValid() {
    return this
      .withTitle('Валидная задача')
      .withDescription('Описание валидной задачи')
      .asNotDone();
  }

  /**
   * Создает минимально валидную TODO (только обязательные поля)
   * @returns {TodoBuilder}
   */
  asMinimal() {
    return this
      .withTitle('Минимальная задача')
      .withDescription('')
      .asNotDone();
  }

  /**
   * Создает TODO с максимальными допустимыми значениями
   * @returns {TodoBuilder}
   */
  asMaximal() {
    return this
      .withTitle('A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH)) // 50 символов
      .withDescription('B'.repeat(CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH)) // 200 символов
      .asDone();
  }

  // === МЕТОДЫ ДЛЯ НЕГАТИВНЫХ ТЕСТОВ ===

  /**
   * Создает TODO с пустым заголовком (невалидная)
   * @returns {TodoBuilder}
   */
  withEmptyTitle() {
    this.todo.title = '';
    return this;
  }

  /**
   * Создает TODO со слишком длинным заголовком
   * @returns {TodoBuilder}
   */
  withTooLongTitle() {
    this.todo.title = 'A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH + 1); // 51 символ
    return this;
  }

  /**
   * Создает TODO со слишком длинным описанием
   * @returns {TodoBuilder}
   */
  withTooLongDescription() {
    this.todo.description = 'B'.repeat(CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH + 1); // 201 символ
    return this;
  }

  /**
   * Создает TODO с заголовком из специальных символов
   * @returns {TodoBuilder}
   */
  withSpecialCharactersTitle() {
    this.todo.title = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    return this;
  }

  /**
   * Создает TODO с заголовком из эмодзи
   * @returns {TodoBuilder}
   */
  withEmojiTitle() {
    this.todo.title = '🚀 📝 ✅ 🎯 💻';
    return this;
  }

  /**
   * Создает TODO с многоязычным заголовком
   * @returns {TodoBuilder}
   */
  withMultiLanguageTitle() {
    this.todo.title = 'Hello Привет 你好 こんにちは';
    return this;
  }

  // === МЕТОДЫ С НЕИЗВЕСТНЫМИ ПОЛЯМИ ===

  /**
   * Добавляет неизвестное поле к TODO (для тестирования схемы)
   * @param {string} fieldName - имя поля
   * @param {any} fieldValue - значение поля
   * @returns {TodoBuilder}
   */
  withUnknownField(fieldName, fieldValue) {
    this.todo[fieldName] = fieldValue;
    return this;
  }

  /**
   * Добавляет несколько неизвестных полей
   * @returns {TodoBuilder}
   */
  withMultipleUnknownFields() {
    return this
      .withUnknownField('unknownField', 'test value')
      .withUnknownField('anotherField', 12345)
      .withUnknownField('booleanField', true);
  }

  // === МЕТОДЫ ДЛЯ ГРАНИЧНЫХ СЛУЧАЕВ ===

  /**
   * TODO с заголовком ровно на границе лимита
   * @returns {TodoBuilder}
   */
  withBoundaryTitle() {
    this.todo.title = 'A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH); // Ровно 50 символов
    return this;
  }

  /**
   * TODO с описанием ровно на границе лимита
   * @returns {TodoBuilder}
   */
  withBoundaryDescription() {
    this.todo.description = 'B'.repeat(CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH); // Ровно 200 символов
    return this;
  }

  /**
   * TODO с заголовком на 1 символ меньше лимита
   * @returns {TodoBuilder}
   */
  withAlmostMaxTitle() {
    this.todo.title = 'A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH - 1); // 49 символов
    return this;
  }

  // === УТИЛИТНЫЕ МЕТОДЫ ===

  /**
   * Клонирует текущий builder для создания вариаций
   * @returns {TodoBuilder}
   */
  clone() {
    const cloned = new TodoBuilder();
    cloned.todo = { ...this.todo };
    return cloned;
  }

  /**
   * Сбрасывает builder к начальному состоянию
   * @returns {TodoBuilder}
   */
  reset() {
    this.todo = {
      title: '',
      description: '',
      doneStatus: false
    };
    return this;
  }

  /**
   * Финальный метод - создает итоговый объект TODO
   * @returns {Object} - объект TODO для отправки в API
   */
  build() {
    // Создаем копию, чтобы не изменять состояние builder-а
    return { ...this.todo };
  }

  // === СТАТИЧЕСКИЕ МЕТОДЫ (БЫСТРЫЕ СОЗДАТЕЛИ) ===

  /**
   * Быстрое создание простой валидной TODO
   * @param {string} title - заголовок
   * @returns {Object}
   */
  static createSimple(title = 'Простая задача') {
    return new TodoBuilder()
      .withTitle(title)
      .withDescription('Простое описание')
      .asNotDone()
      .build();
  }

  /**
   * Быстрое создание случайной TODO
   * @returns {Object}
   */
  static createRandom() {
    return new TodoBuilder()
      .asRandom()
      .build();
  }

  /**
   * Быстрое создание невалидной TODO для негативных тестов
   * @returns {Object}
   */
  static createInvalid() {
    return new TodoBuilder()
      .withTooLongTitle()
      .withTooLongDescription()
      .build();
  }
}