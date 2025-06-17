/**
 * Централизованная конфигурация для API тестов
 * Здесь хранятся все константы, которые могут измениться
 */

export const CONFIG = {
  // === БАЗОВЫЕ URL ===
  BASE_URL: 'https://apichallenges.herokuapp.com',
  
  // === API ЭНДПОИНТЫ ===
  // Группируем по функциональности для удобства
  ENDPOINTS: {
    // Challenger API
    CHALLENGER: '/challenger',
    CHALLENGER_BY_ID: '/challenger/{id}',
    CHALLENGER_DATABASE: '/challenger/database/{id}',
    
    // Challenges API  
    CHALLENGES: '/challenges',
    
    // TODO API
    TODOS: '/todos',
    TODO_BY_ID: '/todos/{id}',
    TODO_SINGULAR: '/todo', // для негативного теста (должен вернуть 404)
    
    // System API
    HEARTBEAT: '/heartbeat',
    
    // Authentication API
    SECRET_TOKEN: '/secret/token',
    SECRET_NOTE: '/secret/note',
  },

  // === HTTP МЕТОДЫ ===
  METHODS: {
    GET: 'GET',
    POST: 'POST',
    PUT: 'PUT',
    PATCH: 'PATCH',
    DELETE: 'DELETE',
    HEAD: 'HEAD',
    OPTIONS: 'OPTIONS',
    TRACE: 'TRACE',
  },

  // === HTTP СТАТУС КОДЫ ===
  // Группируем по типам для понимания
  STATUS_CODES: {
    // Успешные ответы (2xx)
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    
    // Ошибки клиента (4xx)
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    METHOD_NOT_ALLOWED: 405,
    NOT_ACCEPTABLE: 406,
    PAYLOAD_TOO_LARGE: 413,
    UNSUPPORTED_MEDIA_TYPE: 415,
    
    // Ошибки сервера (5xx)
    INTERNAL_SERVER_ERROR: 500,
    NOT_IMPLEMENTED: 501,
  },

  // === HTTP ЗАГОЛОВКИ ===
  HEADERS: {
    // Специальные заголовки API Challenges
    CHALLENGER: 'x-challenger',
    AUTH_TOKEN: 'X-AUTH-TOKEN',
    METHOD_OVERRIDE: 'X-HTTP-Method-Override',
    
    // Стандартные HTTP заголовки
    CONTENT_TYPE: 'Content-Type',
    ACCEPT: 'Accept',
    AUTHORIZATION: 'Authorization',
  },

  // === CONTENT TYPES ===
  CONTENT_TYPES: {
    JSON: 'application/json',
    XML: 'application/xml',
    ANY: '*/*',
    GZIP: 'application/gzip',
  },

  // === ОГРАНИЧЕНИЯ И ЛИМИТЫ ===
  // Берем из документации API Challenges
  LIMITS: {
    TODO_TITLE_MAX_LENGTH: 50,
    TODO_DESCRIPTION_MAX_LENGTH: 200,
    TODO_PAYLOAD_MAX_LENGTH: 5000,
    SECRET_NOTE_MAX_LENGTH: 100,
    MAX_TODOS_PER_USER: 20,
  },

  // === ДАННЫЕ ДЛЯ АУТЕНТИФИКАЦИИ ===
  AUTH: {
    BASIC_USERNAME: 'admin',
    BASIC_PASSWORD: 'password',
  },

  // === НАСТРОЙКИ ТЕСТОВ ===
  TEST_SETTINGS: {
    // Данные для позитивных тестов
    VALID_TODO_TITLE: 'Test TODO',
    VALID_TODO_DESCRIPTION: 'Test Description',
    
    // Данные для негативных тестов
    TOO_LONG_TITLE: 'A'.repeat(51),           // 51 символ - больше лимита
    TOO_LONG_DESCRIPTION: 'B'.repeat(201),    // 201 символ - больше лимита
    TOO_LONG_PAYLOAD: 'C'.repeat(5001),       // 5001 символ - больше лимита
    
    // Невалидные данные
    INVALID_JSON: '{"invalid": json}',
    UNKNOWN_FIELD: { unknownField: 'value' },
  },

  // === REGEXP ПАТТЕРНЫ ===
  PATTERNS: {
    // GUID формат для challenger token
    GUID: /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/,
    // ID для TODO (обычно число)
    TODO_ID: /^\d+$/,
  },
};