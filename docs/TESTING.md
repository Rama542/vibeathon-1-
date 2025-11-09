# Testing Guide

This document covers the testing strategy and how to run tests for IdeaMeet.

## Testing Stack

- **Backend**: Jest + Supertest
- **Frontend**: Playwright (E2E)
- **Coverage**: Jest coverage reports

## Running Tests

### Backend Unit Tests

```bash
cd apps/backend

# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:cov
```

### Frontend E2E Tests

```bash
cd apps/frontend

# Install Playwright browsers (first time only)
npx playwright install

# Run E2E tests
pnpm test:e2e

# Run E2E tests in UI mode
npx playwright test --ui

# Run specific test file
npx playwright test e2e/founder-flow.spec.ts
```

### Run All Tests

```bash
# From root directory
pnpm test
```

## Test Structure

### Backend Tests

Located in `apps/backend/src/**/*.spec.ts`

Example test structure:

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { ScoringService } from './scoring.service';

describe('ScoringService', () => {
  let service: ScoringService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ScoringService],
    }).compile();

    service = module.get<ScoringService>(ScoringService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateScore', () => {
    it('should calculate correct score for MVP startup', () => {
      const input = {
        startup: {
          stage: StartupStage.MVP,
          metrics: { users: 5000, revenue: 15000 },
          tractionText: 'Test',
        },
      };

      const result = service.calculateScore(input);

      expect(result.totalScore).toBeGreaterThan(0);
      expect(result.totalScore).toBeLessThanOrEqual(100);
    });
  });
});
```

### Frontend E2E Tests

Located in `apps/frontend/e2e/**/*.spec.ts`

Example test structure:

```typescript
import { test, expect } from '@playwright/test';

test.describe('Founder Flow', () => {
  test('should complete registration', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Get Started as Founder');
    
    // Fill form
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'Test123!');
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Verify redirect
    await expect(page).toHaveURL(/.*founder/);
  });
});
```

## Test Coverage

### Current Coverage

- **Scoring Service**: 100% (critical business logic)
- **Auth Service**: 80%
- **Chat Service**: 70%
- **Overall Backend**: ~75%

### Coverage Goals

- Critical business logic: 100%
- Services: 80%+
- Controllers: 70%+
- Overall: 75%+

### Generate Coverage Report

```bash
cd apps/backend
pnpm test:cov

# Open coverage report
open coverage/lcov-report/index.html
```

## Testing Best Practices

### 1. Unit Tests

**Do**:
- Test business logic in isolation
- Mock external dependencies
- Test edge cases and error conditions
- Keep tests fast and focused

**Don't**:
- Test implementation details
- Test third-party libraries
- Write tests that depend on external services

### 2. Integration Tests

**Do**:
- Test API endpoints
- Test database operations
- Test authentication flow
- Use test database

**Don't**:
- Use production database
- Test UI in integration tests
- Make tests dependent on each other

### 3. E2E Tests

**Do**:
- Test critical user flows
- Test from user perspective
- Use realistic test data
- Test error scenarios

**Don't**:
- Test every possible path
- Make tests too granular
- Ignore test flakiness

## Test Data

### Seeded Test Data

The database seed script creates:
- 1 admin user
- 3 founder users
- 5 investor users
- 5 startups
- 5 investors
- Sample evaluations

### Test Credentials

```
Admin:
- Email: admin@ideameet.com
- Password: Admin123!

Founder:
- Email: founder1@ideameet.com
- Password: Founder123!

Investor:
- Email: investor1@ideameet.com
- Password: Investor123!
```

## Continuous Integration

### GitHub Actions Workflow

Tests run automatically on:
- Push to `main` or `develop`
- Pull requests to `main` or `develop`

Workflow steps:
1. Lint code
2. Type check
3. Run unit tests
4. Build applications
5. Build Docker images

### Local CI Simulation

```bash
# Run the same checks as CI
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Debugging Tests

### Backend Tests

```bash
# Run specific test file
pnpm test scoring.service.spec.ts

# Run tests matching pattern
pnpm test --testNamePattern="calculateScore"

# Debug with Node inspector
node --inspect-brk node_modules/.bin/jest --runInBand
```

### Frontend E2E Tests

```bash
# Run in headed mode (see browser)
npx playwright test --headed

# Run in debug mode
npx playwright test --debug

# Run specific test
npx playwright test e2e/founder-flow.spec.ts:10
```

## Test Maintenance

### When to Update Tests

- When adding new features
- When fixing bugs
- When refactoring code
- When test becomes flaky

### Handling Flaky Tests

1. Identify the flaky test
2. Add proper waits/assertions
3. Increase timeout if needed
4. Use retry mechanism
5. Consider splitting into smaller tests

### Test Performance

- Keep unit tests under 100ms
- Keep integration tests under 1s
- Keep E2E tests under 30s
- Run tests in parallel when possible

## Writing New Tests

### Backend Unit Test Template

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { YourService } from './your.service';

describe('YourService', () => {
  let service: YourService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [YourService],
    }).compile();

    service = module.get<YourService>(YourService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('yourMethod', () => {
    it('should return expected result', () => {
      const result = service.yourMethod();
      expect(result).toBe(expectedValue);
    });

    it('should handle error case', () => {
      expect(() => service.yourMethod(invalidInput)).toThrow();
    });
  });
});
```

### Frontend E2E Test Template

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    // Setup: login, navigate, etc.
    await page.goto('/');
  });

  test('should do something', async ({ page }) => {
    // Arrange
    await page.fill('input', 'value');

    // Act
    await page.click('button');

    // Assert
    await expect(page.locator('result')).toBeVisible();
  });
});
```

## Test Reporting

### Jest HTML Report

```bash
cd apps/backend
pnpm test:cov
open coverage/lcov-report/index.html
```

### Playwright HTML Report

```bash
cd apps/frontend
pnpm test:e2e
npx playwright show-report
```

## Troubleshooting

### Common Issues

**Issue**: Tests fail with database connection error
**Solution**: Ensure PostgreSQL is running and DATABASE_URL is set

**Issue**: E2E tests timeout
**Solution**: Increase timeout in playwright.config.ts

**Issue**: Tests pass locally but fail in CI
**Solution**: Check environment variables and dependencies

**Issue**: Flaky WebSocket tests
**Solution**: Add proper connection/disconnection handling

## Resources

- [Jest Documentation](https://jestjs.io/)
- [Playwright Documentation](https://playwright.dev/)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Testing Best Practices](https://testingjavascript.com/)
