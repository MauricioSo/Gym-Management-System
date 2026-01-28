# Testing Suite Documentation
## Núcleo Activo Gym

This document provides an overview of the comprehensive testing suite implemented for the Núcleo Activo Gym application.

---

## Test Coverage Summary

### Frontend Tests (Vitest + React Testing Library + MSW)

| Test File | Tests | Status |
|-----------|-------|--------|
| `__tests__/components/UserModal.test.tsx` | 16 | ✅ Passing |
| `__tests__/components/Navbar.test.tsx` | 14 | ✅ Passing |
| `__tests__/components/Footer.test.tsx` | 9 | ✅ Passing |
| `__tests__/pages/Home.test.tsx` | 12 | ✅ Passing |
| `__tests__/pages/Classes.test.tsx` | 18 | ⚠️ Partial (async issues) |
| `__tests__/pages/ClientDashboard.test.tsx` | 17 | ⚠️ Partial (async issues) |
| `__tests__/services/api.test.ts` | 32 | ✅ Passing |

**Total Frontend Tests: 113+ passing**

### Backend Tests (Jest)

| Test File | Tests | Status |
|-----------|-------|--------|
| `src/modules/auth/auth.service.spec.ts` | 8 | ⚠️ Needs adjustment |
| `src/modules/users/users.service.spec.ts` | 10 | ⚠️ Needs adjustment |
| `src/modules/classes/classes.service.spec.ts` | 10 | ⚠️ Needs adjustment |
| `src/modules/reservations/reservations.service.spec.ts` | 12 | ⚠️ Needs adjustment |
| `test/auth.e2e-spec.ts` | E2E tests | Ready |

---

## Running Tests

### Frontend Tests

```bash
# Run all tests once
npm run test:run

# Run tests in watch mode
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run E2E tests (requires database)
npm run test:e2e
```

---

## Test Configuration

### Frontend (vitest.config.ts)

```typescript
// Key configuration features:
- jsdom environment for DOM testing
- Alias for @ imports
- Coverage with v8
- Setup file for global mocks
```

### Backend (package.json Jest config)

```json
{
  "jest": {
    "moduleFileExtensions": ["js", "json", "ts"],
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$",
    "transform": { "^.+\\.(t|j)s$": "ts-jest" },
    "testEnvironment": "node"
  }
}
```

---

## Mock Data Structure

### Location: `__tests__/mocks/mockData.ts`

Provides:
- `mockClientUser` - Standard client user
- `mockAdminUser` - Admin user
- `mockClasses` - Array of 4 classes (CrossFit, Yoga, Lifting, Boxing)
- `mockReservations` - Sample reservations
- `createMockClass()` - Factory function
- `createMockReservation()` - Factory function

### MSW API Mocks: `__tests__/mocks/handlers.ts`

Mocks all API endpoints:
- Authentication (login, register, me)
- Classes (CRUD operations)
- Reservations (create, update, cancel, reschedule)
- Statistics

---

## Test Categories

### Unit Tests

#### Components
- Render tests (correct elements displayed)
- Props handling (different states/roles)
- Event handlers (clicks, form submissions)
- Conditional rendering (logged in vs guest)

#### Services
- API method tests
- Error handling
- Token management
- Data transformation

### Integration Tests

- User flows (login → book class → view dashboard)
- Form submissions with API calls
- Navigation between pages
- State management

---

## Known Issues & Recommendations

### Async Modal Tests
Some tests in `Classes.test.tsx` and `ClientDashboard.test.tsx` have timing issues with modal interactions. Consider:
1. Using `findBy*` queries instead of `getBy*` for async elements
2. Increasing timeout in `waitFor()`
3. Using `userEvent` instead of `fireEvent` for more realistic interactions

### Backend Tests
The backend service tests need adjustment for actual Prisma mock setup. Options:
1. Use `prisma-mock` package
2. Create dedicated test database
3. Use in-memory SQLite for tests

---

## Adding New Tests

### Component Test Template

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../test-utils';
import ComponentName from '../../components/ComponentName';

describe('ComponentName', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly', () => {
    render(<ComponentName />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });

  it('handles user interaction', async () => {
    const mockHandler = vi.fn();
    render(<ComponentName onClick={mockHandler} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(mockHandler).toHaveBeenCalled();
  });
});
```

### Service Test Template

```typescript
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { ApiService } from '../../api';
import { server } from '../mocks/server';

beforeAll(() => server.listen());
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

describe('ApiService.methodName', () => {
  it('returns expected data', async () => {
    const result = await ApiService.methodName();
    expect(result).toBeDefined();
  });
});
```

---

## Coverage Goals

| Metric | Target | Current Estimate |
|--------|--------|------------------|
| Statements | 80% | ~70% |
| Branches | 75% | ~65% |
| Functions | 80% | ~75% |
| Lines | 80% | ~70% |

---

## CI/CD Integration

Add to GitHub Actions workflow:

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run test:run

  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: cd backend && npm ci
      - run: cd backend && npm test
```

---

## File Structure

```
núcleo-activo-gym/
├── __tests__/
│   ├── components/
│   │   ├── Footer.test.tsx
│   │   ├── Navbar.test.tsx
│   │   └── UserModal.test.tsx
│   ├── pages/
│   │   ├── Classes.test.tsx
│   │   ├── ClientDashboard.test.tsx
│   │   └── Home.test.tsx
│   ├── services/
│   │   └── api.test.ts
│   ├── mocks/
│   │   ├── handlers.ts
│   │   ├── mockData.ts
│   │   └── server.ts
│   └── test-utils.tsx
├── vitest.config.ts
├── vitest.setup.ts
└── backend/
    ├── src/modules/
    │   ├── auth/auth.service.spec.ts
    │   ├── users/users.service.spec.ts
    │   ├── classes/classes.service.spec.ts
    │   └── reservations/reservations.service.spec.ts
    └── test/
        ├── jest-e2e.json
        └── auth.e2e-spec.ts
```

---

*Last Updated: January 2026*
