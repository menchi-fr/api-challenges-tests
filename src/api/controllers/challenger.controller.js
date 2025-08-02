import { CONFIG } from '../../config/config.js';

export class ChallengerController {
  constructor(request) {
    this.request = request;
    this.challengerToken = null;
  }

  async createChallenger() {
    const response = await this.request.post(CONFIG.ENDPOINTS.CHALLENGER, {
      headers: {
        [CONFIG.HEADERS.CONTENT_TYPE]: CONFIG.CONTENT_TYPES.JSON,
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,
      },
      data: {}
    });

    const headers = response.headers();
    this.challengerToken = headers[CONFIG.HEADERS.CHALLENGER.toLowerCase()];

    return {
      response,
      challengerToken: this.challengerToken,
    };
  }

  async getChallenges() {
    this._ensureTokenExists();

    const response = await this.request.get(CONFIG.ENDPOINTS.CHALLENGES, {
      headers: {
        [CONFIG.HEADERS.CHALLENGER]: this.challengerToken,
        [CONFIG.HEADERS.ACCEPT]: CONFIG.CONTENT_TYPES.JSON,
      },
    });

    return response;
  }

  async getChallengerProgress(guid = null) {
    const challengerGuid = guid || this.challengerToken;
    this._ensureTokenExists(challengerGuid);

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

  async restoreChallengerProgress(guid, progressData) {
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

  getChallengerToken() {
    return this.challengerToken;
  }

  setChallengerToken(token) {
    this.challengerToken = token;
  }

  getGuiUrl() {
    this._ensureTokenExists();
    return `${CONFIG.BASE_URL}/gui/challenges/${this.challengerToken}`;
  }

  _ensureTokenExists(token = null) {
    const tokenToCheck = token || this.challengerToken;
    if (!tokenToCheck) {
      throw new Error('Challenger token отсутствует! Сначала вызовите createChallenger()');
    }
  }

  static isValidToken(token) {
    return CONFIG.PATTERNS.GUID.test(token);
  }
}