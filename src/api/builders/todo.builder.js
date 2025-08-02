import { faker } from '@faker-js/faker';
import { CONFIG } from '../../config/config.js';

export class TodoBuilder {
  constructor() {
    this.todo = {
      title: '',
      description: '',
      doneStatus: false
    };
  }

  withTitle(title) {
    this.todo.title = title;
    return this;
  }

  withDescription(description) {
    this.todo.description = description;
    return this;
  }

  withDoneStatus(doneStatus) {
    this.todo.doneStatus = doneStatus;
    return this;
  }

  asDone() {
    this.todo.doneStatus = true;
    return this;
  }

  asNotDone() {
    this.todo.doneStatus = false;
    return this;
  }

  withRandomTitle() {
    this.todo.title = faker.lorem.words({ min: 1, max: 5 });
    return this;
  }

  withRandomDescription() {
    this.todo.description = faker.lorem.sentence({ min: 5, max: 15 });
    return this;
  }

  withRandomDoneStatus() {
    this.todo.doneStatus = faker.datatype.boolean();
    return this;
  }

  asRandom() {
    return this
      .withRandomTitle()
      .withRandomDescription()
      .withRandomDoneStatus();
  }

  asValid() {
    return this
      .withTitle('Валидная задача')
      .withDescription('Описание валидной задачи')
      .asNotDone();
  }

  asMinimal() {
    return this
      .withTitle('Минимальная задача')
      .withDescription('')
      .asNotDone();
  }

  asMaximal() {
    return this
      .withTitle('A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH))
      .withDescription('B'.repeat(CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH))
      .asDone();
  }

  withEmptyTitle() {
    this.todo.title = '';
    return this;
  }

  withTooLongTitle() {
    this.todo.title = 'A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH + 1);
    return this;
  }

  withTooLongDescription() {
    this.todo.description = 'B'.repeat(CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH + 1);
    return this;
  }

  withSpecialCharactersTitle() {
    this.todo.title = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    return this;
  }

  withEmojiTitle() {
    this.todo.title = '📝 ✅ 🎯 💻';
    return this;
  }

  withMultiLanguageTitle() {
    this.todo.title = 'Hello Привет 你好 こんにちは';
    return this;
  }

  withUnknownField(fieldName, fieldValue) {
    this.todo[fieldName] = fieldValue;
    return this;
  }

  withMultipleUnknownFields() {
    return this
      .withUnknownField('unknownField', 'test value')
      .withUnknownField('anotherField', 12345)
      .withUnknownField('booleanField', true);
  }

  withBoundaryTitle() {
    this.todo.title = 'A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH);
    return this;
  }

  withBoundaryDescription() {
    this.todo.description = 'B'.repeat(CONFIG.LIMITS.TODO_DESCRIPTION_MAX_LENGTH);
    return this;
  }

  withAlmostMaxTitle() {
    this.todo.title = 'A'.repeat(CONFIG.LIMITS.TODO_TITLE_MAX_LENGTH - 1);
    return this;
  }

  clone() {
    const cloned = new TodoBuilder();
    cloned.todo = { ...this.todo };
    return cloned;
  }

  reset() {
    this.todo = {
      title: '',
      description: '',
      doneStatus: false
    };
    return this;
  }

  build() {
    return { ...this.todo };
  }

  static createSimple(title = 'Простая задача') {
    return new TodoBuilder()
      .withTitle(title)
      .withDescription('Простое описание')
      .asNotDone()
      .build();
  }

  static createRandom() {
    return new TodoBuilder()
      .asRandom()
      .build();
  }

  static createInvalid() {
    return new TodoBuilder()
      .withTooLongTitle()
      .withTooLongDescription()
      .build();
  }
}