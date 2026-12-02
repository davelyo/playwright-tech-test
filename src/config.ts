// The tests target the public demos by default, so `npm test` needs no set-up.
// Set these environment variables to point the same tests at another environment.
// Base URLs must end with "/", because the tests use relative paths.
export const config = {
  petstore: {
    baseUrl: process.env.PETSTORE_BASE_URL ?? "https://petstore.swagger.io/v2/",
  },
  orangeHrm: {
    baseUrl:
      process.env.ORANGEHRM_BASE_URL ??
      "https://opensource-demo.orangehrmlive.com/web/index.php/",
    // Public credentials shown on the OrangeHRM demo's own login page
    username: process.env.ORANGEHRM_USERNAME ?? "Admin",
    password: process.env.ORANGEHRM_PASSWORD ?? "admin123",
  },
};
