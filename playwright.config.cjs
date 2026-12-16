module.exports = {
  testDir: './specs',
  timeout: 30000,
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:3101', headless: true },
  webServer: {
    command: 'node server/main.mjs',
    url: 'http://127.0.0.1:3101',
    reuseExistingServer: false,
    env: { HOST: '127.0.0.1', PORT: '3101', DATABASE_PATH: './var/browser-test.sqlite', MENTOR_EMAIL: 'browser-mentor@test.local', MENTOR_PASSWORD: 'browser-test-mentor-password', STUDENT_INVITE_CODE: 'browser-test-invite-code' }
  }
};
