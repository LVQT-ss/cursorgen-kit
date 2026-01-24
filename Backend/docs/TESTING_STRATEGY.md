# 🧪 API Automation Testing Strategy

## 1. Overview
Automated testing ensures that your API behaves exactly as expected and prevents "regressions" (bugs introduced by new changes). For a NestJS backend, the **Gold Standard** is **End-to-End (E2E) Testing** using `Jest` and `Supertest`.

## 2. The Tech Stack
-   **Jest**: A JavaScript testing framework (already installed).
-   **Supertest**: A library to simulate HTTP requests (GET, POST, etc.) to your API without opening a browser.
-   **Test Database**: A separate database (usually Dockerized or a temporary schema) to avoid deleting real data.

## 3. How it Works
1.  **Setup**: The test script spins up a temporary instance of your Backend.
2.  **Execute**: It sends real HTTP requests (e.g., `POST /auth/login`) to your endpoints.
3.  **Verify**: It checks if the response status is `200 OK` and the data matches expectations.
4.  **Teardown**: It wipes the test data so the next test starts fresh.

## 4. The "Master Prompt" for AI Agents
If you want to use an AI (like me) to write the tests for you, copy and paste this prompt. It provides all the context needed for high-quality tests.

### 📋 Copy this Prompt:
```markdown
I need you to write **End-to-End (E2E) Tests** for the [Module Name] module in my NestJS application.

**Context:**
- Framework: NestJS + Prisma + Jest + Supertest.
- Auth: Uses JWT (you need to mock the `JwtAuthGuard` or login first to get a token).
- Database: Use the existing PrismaService. Do NOT mock the database; we want real integration tests.

**Requirements:**
1. Create a file named `[module-name].e2e-spec.ts` in the `test/` folder.
2. Use `beforeAll` to setup the NestApplication.
3. Use `afterAll` to clean up data (delete the records created during testing).
4. Write test cases for:
   - Happy Path (Success cases, e.g., 200 OK).
   - Validation Errors (e.g., 400 Bad Request for missing fields).
   - Auth Errors (e.g., 401 Unauthorized).
   - Permission Errors (e.g., 403 Forbidden for non-admin users).

**Specific Scenarios to Test:**
- [List specific flows, e.g., "User logs in, gets token, then requests profile"]
```

## 5. Workflow Example
To test the entire application, you would run:
```bash
# Run all e2e tests
npm run test:e2e
```

## 6. Next Steps for You
1.  **Setup Test Environment**: Ensure you have a `.env.test` file (optional, or just use dev DB with caution).
2.  **Generate First Test**: Ask me to "Generate E2E tests for the Auth Module".
3.  **Run & Refine**: Run the test, fix any bugs found, and repeat.
