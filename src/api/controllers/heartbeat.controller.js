import { CONFIG } from '../../config/config.js';

export class HeartbeatController {
  constructor(request) {
    this.request = request;
  }

  async getHeartbeat() {
    const response = await this.request.get(CONFIG.ENDPOINTS.HEARTBEAT);
    return response;
  }

  async deleteHeartbeat() {
    const response = await this.request.delete(CONFIG.ENDPOINTS.HEARTBEAT);
    return response;
  }

  async patchHeartbeat() {
    const response = await this.request.patch(CONFIG.ENDPOINTS.HEARTBEAT);
    return response;
  }

  async traceHeartbeat() {
    const response = await this.request.fetch(CONFIG.ENDPOINTS.HEARTBEAT, {
      method: 'TRACE'
    });
    return response;
  }

  async postAsDelete() {
    const response = await this.request.post(CONFIG.ENDPOINTS.HEARTBEAT, {
      headers: {
        [CONFIG.HEADERS.METHOD_OVERRIDE]: 'DELETE'
      }
    });
    return response;
  }

  async postAsPatch() {
    const response = await this.request.post(CONFIG.ENDPOINTS.HEARTBEAT, {
      headers: {
        [CONFIG.HEADERS.METHOD_OVERRIDE]: 'PATCH'
      }
    });
    return response;
  }

  async postAsTrace() {
    const response = await this.request.post(CONFIG.ENDPOINTS.HEARTBEAT, {
      headers: {
        [CONFIG.HEADERS.METHOD_OVERRIDE]: 'TRACE'
      }
    });
    return response;
  }
}