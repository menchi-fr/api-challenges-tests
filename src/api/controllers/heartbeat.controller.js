import { CONFIG } from '../../config/config.js';

/**
 * Контроллер для работы с системными эндпоинтами
 * 
 * Heartbeat эндпоинт используется для проверки состояния сервера
 * и тестирования различных HTTP методов.
 */
export class HeartbeatController {
  constructor(request) {
    this.request = request;
  }

  /**
   * GET запрос к /heartbeat
   * Должен возвращать 204 No Content когда сервер работает
   * 
   * @returns {Promise<Response>}
   */
  async getHeartbeat() {
    console.log('💓 Проверяем heartbeat (GET)...');

    const response = await this.request.get(CONFIG.ENDPOINTS.HEARTBEAT);

    console.log(`✅ Heartbeat GET статус: ${response.status()}`);
    return response;
  }

  /**
   * DELETE запрос к /heartbeat
   * Должен возвращать 405 Method Not Allowed
   * 
   * @returns {Promise<Response>}
   */
  async deleteHeartbeat() {
    console.log('🗑️ Проверяем heartbeat (DELETE)...');

    const response = await this.request.delete(CONFIG.ENDPOINTS.HEARTBEAT);

    console.log(`✅ Heartbeat DELETE статус: ${response.status()}`);
    return response;
  }

  /**
   * PATCH запрос к /heartbeat
   * Должен возвращать 500 Internal Server Error
   * 
   * @returns {Promise<Response>}
   */
  async patchHeartbeat() {
    console.log('🔧 Проверяем heartbeat (PATCH)...');

    const response = await this.request.patch(CONFIG.ENDPOINTS.HEARTBEAT);

    console.log(`✅ Heartbeat PATCH статус: ${response.status()}`);
    return response;
  }

  /**
   * TRACE запрос к /heartbeat
   * Должен возвращать 501 Not Implemented
   * 
   * @returns {Promise<Response>}
   */
  async traceHeartbeat() {
    console.log('🔍 Проверяем heartbeat (TRACE)...');

    const response = await this.request.fetch(CONFIG.ENDPOINTS.HEARTBEAT, {
      method: 'TRACE'
    });

    console.log(`✅ Heartbeat TRACE статус: ${response.status()}`);
    return response;
  }

  /**
   * POST запрос с X-HTTP-Method-Override для DELETE
   * Должен возвращать 405 Method Not Allowed
   * 
   * @returns {Promise<Response>}
   */
  async postAsDelete() {
    console.log('🔄 POST с override на DELETE...');

    const response = await this.request.post(CONFIG.ENDPOINTS.HEARTBEAT, {
      headers: {
        [CONFIG.HEADERS.METHOD_OVERRIDE]: 'DELETE'
      }
    });

    console.log(`✅ POST as DELETE статус: ${response.status()}`);
    return response;
  }

  /**
   * POST запрос с X-HTTP-Method-Override для PATCH
   * Должен возвращать 500 Internal Server Error
   * 
   * @returns {Promise<Response>}
   */
  async postAsPatch() {
    console.log('🔄 POST с override на PATCH...');

    const response = await this.request.post(CONFIG.ENDPOINTS.HEARTBEAT, {
      headers: {
        [CONFIG.HEADERS.METHOD_OVERRIDE]: 'PATCH'
      }
    });

    console.log(`✅ POST as PATCH статус: ${response.status()}`);
    return response;
  }

  /**
   * POST запрос с X-HTTP-Method-Override для TRACE
   * Должен возвращать 501 Not Implemented
   * 
   * @returns {Promise<Response>}
   */
  async postAsTrace() {
    console.log('🔄 POST с override на TRACE...');

    const response = await this.request.post(CONFIG.ENDPOINTS.HEARTBEAT, {
      headers: {
        [CONFIG.HEADERS.METHOD_OVERRIDE]: 'TRACE'
      }
    });

    console.log(`✅ POST as TRACE статус: ${response.status()}`);
    return response;
  }
}