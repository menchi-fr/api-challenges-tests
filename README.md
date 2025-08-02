Проект содержит 39 автотестов для тестирования REST API, челленджи с https://apichallenges.herokuapp.com/gui/challenges/12a781d9-3b55-4d65-99cb-44113bdedca3. Реализованы тесты для всех основных HTTP методов: GET, POST, PUT, DELETE, PATCH. Использованы паттерны Controller и Builder для организации кода.

# Установка и запуск
npm install
npx playwright install

# Запустить все тесты:
npm test

# Дополнительные команды
npm run test:ui          # UI режим
npm run report