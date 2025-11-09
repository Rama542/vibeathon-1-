# Contributing to IdeaMeet

Thank you for your interest in contributing to IdeaMeet! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the community
- Show empathy towards other community members

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+
- Docker and Docker Compose
- PostgreSQL 16 (or use Docker)
- Git

### Setup Development Environment

1. Fork the repository
2. Clone your fork:
```bash
git clone https://github.com/YOUR_USERNAME/ideameet.git
cd ideameet
```

3. Install dependencies:
```bash
pnpm install
```

4. Copy environment file:
```bash
cp .env.example .env
```

5. Start services:
```bash
docker-compose up -d postgres
cd apps/backend
pnpm prisma migrate dev
pnpm prisma db seed
```

6. Start development servers:
```bash
# Terminal 1 - Backend
cd apps/backend
pnpm dev

# Terminal 2 - Frontend
cd apps/frontend
pnpm dev
```

## Development Workflow

### Branch Naming

- Feature: `feature/description`
- Bug fix: `fix/description`
- Documentation: `docs/description`
- Refactor: `refactor/description`

Example: `feature/add-email-notifications`

### Commit Messages

Follow conventional commits format:

```
type(scope): subject

body (optional)

footer (optional)
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples**:
```
feat(chat): add message export functionality
fix(auth): resolve JWT expiration issue
docs(api): update authentication endpoints
```

### Pull Request Process

1. Create a new branch from `develop`
2. Make your changes
3. Write/update tests
4. Ensure all tests pass:
```bash
pnpm lint
pnpm typecheck
pnpm test
```

5. Commit your changes with meaningful messages
6. Push to your fork
7. Create a Pull Request to `develop` branch
8. Fill out the PR template
9. Wait for review

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] E2E tests added/updated
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests pass locally
```

## Code Style

### TypeScript

- Use TypeScript for all new code
- Enable strict mode
- Avoid `any` type when possible
- Use interfaces for object shapes
- Use enums for constants

### Formatting

- Use Prettier for formatting (configured)
- 2 spaces for indentation
- Single quotes for strings
- Trailing commas in objects/arrays
- Semicolons required

### Naming Conventions

- **Files**: kebab-case (`user-service.ts`)
- **Classes**: PascalCase (`UserService`)
- **Functions**: camelCase (`getUserById`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRIES`)
- **Interfaces**: PascalCase with `I` prefix optional (`User` or `IUser`)

### Backend (NestJS)

- Use dependency injection
- Follow module structure
- Use DTOs for validation
- Add Swagger decorators
- Write JSDoc comments for public methods

Example:
```typescript
/**
 * Creates a new startup
 * @param founderId - ID of the founder
 * @param data - Startup data
 * @returns Created startup
 */
async create(founderId: string, data: CreateStartupDto) {
  return this.prisma.startup.create({
    data: { ...data, founderId },
  });
}
```

### Frontend (Next.js)

- Use functional components
- Use hooks for state management
- Keep components small and focused
- Use TypeScript interfaces for props
- Add accessibility attributes

Example:
```typescript
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export default function Button({ label, onClick, disabled }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="btn"
      aria-label={label}
    >
      {label}
    </button>
  );
}
```

## Testing Guidelines

### Unit Tests

- Test business logic
- Mock external dependencies
- Test edge cases
- Aim for 80%+ coverage

### E2E Tests

- Test critical user flows
- Use realistic test data
- Test error scenarios
- Keep tests maintainable

### Running Tests

```bash
# Backend unit tests
cd apps/backend
pnpm test

# Frontend E2E tests
cd apps/frontend
pnpm test:e2e

# All tests
pnpm test
```

## Documentation

### Code Documentation

- Add JSDoc comments for public APIs
- Explain complex logic
- Document assumptions
- Include examples for utilities

### API Documentation

- Update Swagger decorators
- Update `docs/API.md`
- Include request/response examples
- Document error cases

### User Documentation

- Update README.md if needed
- Add deployment notes
- Document configuration options
- Include troubleshooting tips

## Database Changes

### Migrations

1. Make schema changes in `prisma/schema.prisma`
2. Create migration:
```bash
cd apps/backend
pnpm prisma migrate dev --name description
```

3. Update seed data if needed
4. Test migration on clean database
5. Document breaking changes

### Seed Data

- Keep seed data realistic
- Include diverse examples
- Update when schema changes
- Document test credentials

## Security

### Reporting Vulnerabilities

- **DO NOT** open public issues for security vulnerabilities
- Email security concerns to: security@ideameet.com
- Include detailed description and steps to reproduce
- Allow time for fix before public disclosure

### Security Best Practices

- Never commit secrets or API keys
- Use environment variables
- Validate all user input
- Sanitize database queries
- Use HTTPS in production
- Keep dependencies updated

## Performance

### Backend

- Use database indexes
- Implement pagination
- Cache expensive operations
- Optimize database queries
- Use connection pooling

### Frontend

- Lazy load components
- Optimize images
- Minimize bundle size
- Use code splitting
- Implement virtual scrolling for long lists

## Accessibility

- Use semantic HTML
- Add ARIA labels
- Ensure keyboard navigation
- Test with screen readers
- Maintain color contrast ratios
- Support reduced motion

## Review Process

### For Reviewers

- Be constructive and respectful
- Test the changes locally
- Check for security issues
- Verify tests pass
- Ensure documentation is updated
- Approve or request changes

### For Contributors

- Respond to feedback promptly
- Make requested changes
- Re-request review after updates
- Be patient during review process

## Release Process

1. Merge approved PRs to `develop`
2. Test on staging environment
3. Create release branch: `release/v1.x.x`
4. Update version numbers
5. Update CHANGELOG.md
6. Merge to `main`
7. Tag release: `v1.x.x`
8. Deploy to production
9. Merge back to `develop`

## Getting Help

- Check existing documentation
- Search closed issues
- Ask in discussions
- Join our Discord (if available)
- Email: support@ideameet.com

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes
- Project README

Thank you for contributing to IdeaMeet! 🚀
