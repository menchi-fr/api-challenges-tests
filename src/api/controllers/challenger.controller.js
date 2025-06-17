import { CONFIG } from '../../config/config.js';

/**
 * Контроллер для работы с Challenger API
 * 
 * Challenger - это как "сессия" в API Challenges.
 * Каждый тестировщик должен зарегистрироваться и получить токен,
 * который используется во всех последующих запросах.
 */
export class ChallengerController {
  constructor(request) {
    this.request = request;           // Playwright request объект
    this.challengerToken = null;      // Здесь храним полученный токен
  }

  /**
   * Регистрация нового challenger
   * POST /challenger
   * 
   * Это первый запрос, который нужно сделать.
   * Сервер создает новую "сессию" и возвращает уникальный токен.
   * 
   * @returns {Promise<{response: Response, challengerToken: string}>}
   */
  async createChallenger() {
    console.log('🚀 Создаем нового challenger...');
    
    const response = await this.request.post(CONFIG.ENDPOINTS.CHALLENGER, {
      headers: {
        [CONFIG.HEADERS.CONTENT_TYPE]: CONFIG.CONTENT_TYPES.JSON,
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,
      },
      // Тело запроса пустое - так требует API
      data: {}
    });

    // Извлекаем токен из заголовков ответа
    const headers = response.headers();
    this.challengerToken = headers[CONFIG.HEADERS.CHALLENGER.toLowerCase()];

    console.log(`✅ Challenger создан! Токен: ${this.challengerToken}`);
    console.log(`🌐 GUI: ${this.getGuiUrl()}`);

    return {
      response,
      challengerToken: this.challengerToken,
    };
  }

  /**
   * Получение списка всех challenges
   * GET /challenges
   * 
   * Возвращает список всех доступных челленджей (должно быть 59 штук)
   * и их статус (выполнен/не выполнен).
   * 
   * @returns {Promise<Response>}
   */
  async getChallenges() {
    this._ensureTokenExists();
    
    console.log('📋 Получаем список challenges...');

    const response = await this.request.get(CONFIG.ENDPOINTS.CHALLENGES, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: this.challengerToken,
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,
      },
    });

    console.log(`✅ Получен список challenges. Статус: ${response.status()}`);
    return response;
  }

  /**
   * Получение прогресса конкретного challenger
   * GET /challenger/{guid}
   * 
   * @param {string} guid - GUID challenger (опционально, по умолчанию текущий)
   * @returns {Promise<Response>}
   */
  async getChallengerProgress(guid = null) {
    const challengerGuid = guid || this.challengerToken;
    this._ensureTokenExists(challengerGuid);
    
    console.log(`📊 Получаем прогресс для challenger: ${challengerGuid}`);

    const response = await this.request.get(
      CONFIG.ENDPOINTS.CHALLENGER_BY_ID.replace('{id}', challengerGuid), 
      {
        headers: {
          [CONFIG.HEADERS.CHALLENGER]: this.challengerToken,
          [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,
        },
      }
    );

    return response;
  }

  /**
   * Восстановление прогресса challenger из сохраненных данных
   * PUT /challenger/{guid}
   * 
   * @param {string} guid - GUID challenger
   * @param {Object} progressData - данные прогресса для восстановления
   * @returns {Promise<Response>}
   */
  async restoreChallengerProgress(guid, progressData) {
    console.log(`🔄 Восстанавливаем прогресс для challenger: ${guid}`);

    const response = await this.request.put(
      CONFIG.ENDPOINTS.CHALLENGER_BY_ID.replace('{id}', guid), 
      {
        headers: {
          [CONFIG.HEADERS.CHALLENGER]: this.challengerToken,
          [CONFIG.HEADERS.CONTENT_TYPE]: CONFIG.CONTENT_TYPES.JSON,
          [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,
        },
        data: progressData,
      }
    );

    return response;
  }

  /**
   * Получение текущего токена challenger
   * @returns {string|null}
   */
  getChallengerToken() {
    return this.challengerToken;
  }

  /**
   * Установка токена challenger (если получен извне)
   * @param {string} token
   */
  setChallengerToken(token) {
    console.log(`🔑 Устанавливаем challenger токен: ${token}`);
    this.challengerToken = token;
  }

  /**
   * Получение URL для просмотра прогресса в GUI
   * @returns {string}
   */
  getGuiUrl() {
    this._ensureTokenExists();
    return `${CONFIG.BASE_URL}/gui/challenges/${this.challengerToken}`;
  }

  /**
   * Проверка, что токен существует
   * @private
   */
  _ensureTokenExists(token = null) {
    const tokenToCheck = token || this.challengerToken;
    if (!tokenToCheck) {
      throw new Error('❌ Challenger token отсутствует! Сначала вызовите createChallenger()');
    }
  }

  /**
   * Проверка, что токен имеет правильный формат (GUID)
   * @param {string} token 
   * @returns {boolean}
   */
  static isValidToken(token) {
    return CONFIG.PATTERNS.GUID.test(token);
  }
}