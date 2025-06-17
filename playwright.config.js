import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Где искать тесты
  testDir: './tests',
  
  // Таймауты
  timeout: 30000,              // 30 секунд на тест
  expect: { timeout: 5000 },   // 5 секунд на проверку
  
  // Настройки для всех тестов
  use: {
    // Базовый URL - будет подставляться к относительным путям
    baseURL: 'https://apichallenges.herokuapp.com',
    
    // Заголовки по умолчанию для всех запросов
    extraHTTPHeaders: {
      'Accept': 'application/json',
    },
    
    // Игнорировать HTTPS ошибки (для тестовых сред)
    ignoreHTTPSErrors: true,
    
    // Таймаут для API запросов
    apiTimeout: 10000,
  },

  // Репортеры - как показывать результаты
  reporter: [
    ['html', { open: 'never' }],    // HTML отчет (не открывать автоматически)
    ['list'],                       // Список в консоли
    ['junit', { outputFile: 'test-results.xml' }]  // JUnit XML для CI/CD
  ],

  // Проекты - можем разделить тесты по типам
  projects: [
    {
      name: 'API Tests',
      testMatch: '**/*.api.spec.js',  // Только файлы с .api.spec.js
      use: {
        // Для API тестов браузер не нужен
        headless: true,
      },
    },
  ],

  // Параллельное выполнение
  fullyParallel: true,              // Тесты независимы друг от друга
  workers: process.env.CI ? 2 : 4,  // На CI меньше воркеров
  
  // Повторы при ошибках
  retries: process.env.CI ? 2 : 0,  // На CI делаем retry
  
  // Вывод подробной информации при ошибках
  reporter: process.env.CI 
    ? [['github'], ['html']] 
    : [['list'], ['html', { open: 'never' }]],
});