export const CONFIG = {
  BASE_URL: 'https://apichallenges.herokuapp.com',
  
  ENDPOINTS: {
    CHALLENGER: '/challenger',
    CHALLENGER_BY_ID: '/challenger/{id}',
    CHALLENGER_DATABASE: '/challenger/database/{id}',
    CHALLENGES: '/challenges',
    TODOS: '/todos',
    TODO_BY_ID: '/todos/{id}',
    TODO_SINGULAR: '/todo',
    HEARTBEAT: '/heartbeat',
    SECRET_TOKEN: '/secret/token',
    SECRET_NOTE: '/secret/note',
  },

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

  STATUS_CODES: {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    METHOD_NOT_ALLOWED: 405,
    NOT_ACCEPTABLE: 406,
    PAYLOAD_TOO_LARGE: 413,
    UNSUPPORTED_MEDIA_TYPE: 415,
    INTERNAL_SERVER_ERROR: 500,
    NOT_IMPLEMENTED: 501,
  },

  HEADERS: {
    CHALLENGER: 'x-challenger',
    AUTH_TOKEN: 'X-AUTH-TOKEN',
    METHOD_OVERRIDE: 'X-HTTP-Method-Override',
    CONTENT_TYPE: 'Content-Type',
    ACCEPT: 'Accept',
    AUTHORIZATION: 'Authorization',
  },

  CONTENT_TYPES: {
    JSON: 'application/json',
    XML: 'application/xml',
    ANY: '*/*',
    GZIP: 'application/gzip',
  },

  LIMITS: {
    TODO_TITLE_MAX_LENGTH: 50,
    TODO_DESCRIPTION_MAX_LENGTH: 200,
    TODO_PAYLOAD_MAX_LENGTH: 5000,
    SECRET_NOTE_MAX_LENGTH: 100,
    MAX_TODOS_PER_USER: 20,
  },

  AUTH: {
    BASIC_USERNAME: 'admin',
    BASIC_PASSWORD: 'password',
  },

  TEST_SETTINGS: {
    VALID_TODO_TITLE: 'Test TODO',
    VALID_TODO_DESCRIPTION: 'Test Description',
    TOO_LONG_TITLE: 'A'.repeat(51),
    TOO_LONG_DESCRIPTION: 'B'.repeat(201),
    TOO_LONG_PAYLOAD: 'C'.repeat(5001),
    INVALID_JSON: '{"invalid": json}',
    UNKNOWN_FIELD: { unknownField: 'value' },
  },

  PATTERNS: {
    GUID: /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/,
    TODO_ID: /^\d+$/,
  },
};