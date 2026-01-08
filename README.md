# IHateMoney API Client

A TypeScript client library for the [IHateMoney](https://ihatemoney.org) API. Manage shared expenses with a clean, type-safe interface that works in browsers and native applications (mobile, desktop).

## Features

- ✨ **Full API Coverage** - Complete implementation of the IHateMoney REST API
- 🔒 **Type-Safe** - Written in TypeScript with comprehensive type definitions
- 🌐 **Universal** - Works in browsers and native applications (no Node.js dependencies)
- 📚 **Well Documented** - JSDoc comments on all methods with examples
- 🧪 **Tested** - Comprehensive test suite using Bun
- 🔐 **Flexible Auth** - Supports both Basic Authentication and Bearer Tokens
- 📖 **OpenAPI Spec** - Includes complete OpenAPI 3.0 specification

## Installation

```bash
# Using npm
npm install ihatemoney-client

# Using bun
bun add ihatemoney-client

# Using yarn
yarn add ihatemoney-client

# Using pnpm
pnpm add ihatemoney-client
```

## Quick Start

```typescript
import { IHateMoneyClient } from 'ihatemoney-client';

// Create a client with basic authentication
const client = new IHateMoneyClient({
  baseUrl: 'https://ihatemoney.org',
  auth: {
    projectId: 'demo',
    password: 'demo'
  }
});

// Get project information
const project = await client.getProject();
console.log(project.name, project.members);

// Add a new member
const memberId = await client.addMember({ name: 'Alice' });

// Create a bill
await client.addBill({
  what: 'Dinner',
  payer: memberId,
  payed_for: [memberId],
  amount: 50.00,
  date: '2024-01-15'
});

// Get statistics
const stats = await client.getStatistics();
stats.forEach(s => {
  console.log(`${s.member.name}: balance $${s.balance}`);
});
```

## Authentication

The client supports two authentication methods:

### Basic Authentication

Use project ID and password:

```typescript
const client = new IHateMoneyClient({
  baseUrl: 'https://ihatemoney.org',
  auth: {
    projectId: 'your-project',
    password: 'your-password'
  }
});
```

### Bearer Token

Generate and use a token:

```typescript
// First authenticate with basic auth
const client = new IHateMoneyClient({
  baseUrl: 'https://ihatemoney.org',
  auth: { projectId: 'demo', password: 'demo' }
});

// Generate a token
const { token } = await client.generateToken();

// Use the token for subsequent requests
const tokenClient = new IHateMoneyClient({
  baseUrl: 'https://ihatemoney.org',
  auth: { token }
});
```

### Dynamic Authentication

You can also set or change authentication after creating the client:

```typescript
const client = new IHateMoneyClient({
  baseUrl: 'https://ihatemoney.org'
});

// Set authentication later
client.setAuth({ projectId: 'demo', password: 'demo' });

// Clear authentication
client.clearAuth();
```

## API Reference

### Projects

#### Create a Project

```typescript
const projectId = await client.createProject({
  name: 'Weekend Trip',
  id: 'weekend-trip',
  password: 'secret123',
  contact_email: 'admin@example.com',
  default_currency: 'USD'  // Optional, defaults to 'XXX'
});
```

#### Get Project Information

```typescript
const project = await client.getProject();
// Or specify a different project
const project = await client.getProject('other-project');
```

#### Update Project

```typescript
await client.updateProject({
  name: 'Updated Name',
  id: 'project-id',
  current_password: 'old-password',
  password: 'new-password',  // Optional
  contact_email: 'new@example.com'
});
```

#### Delete Project

```typescript
await client.deleteProject();
```

#### Generate Token

```typescript
const { token } = await client.generateToken();
// Use token for API or create invitation link:
// https://ihatemoney.org/project-id/join/TOKEN
```

### Members

#### Get All Members

```typescript
const members = await client.getMembers();
```

#### Add a Member

```typescript
const memberId = await client.addMember({
  name: 'Alice',
  weight: 1.0  // Optional, defaults to 1.0
});
```

#### Update a Member

```typescript
const updated = await client.updateMember(memberId, {
  name: 'Alice Smith',
  weight: 1.5,
  activated: true
});
```

#### Delete a Member

```typescript
await client.deleteMember(memberId);
```

### Bills

#### Get All Bills

```typescript
const bills = await client.getBills();
```

#### Get a Specific Bill

```typescript
const bill = await client.getBill(billId);
```

#### Add a Bill

```typescript
const billId = await client.addBill({
  what: 'Dinner at restaurant',
  payer: payerId,
  payed_for: [member1Id, member2Id, member3Id],
  amount: 75.50,
  date: '2024-01-15',  // Optional, defaults to today
  original_currency: 'USD',  // Optional
  external_link: 'https://...'  // Optional
});
```

#### Update a Bill

```typescript
await client.updateBill(billId, {
  what: 'Updated description',
  payer: payerId,
  payed_for: [member1Id, member2Id],
  amount: 85.00
});
```

#### Delete a Bill

```typescript
await client.deleteBill(billId);
```

### Statistics

#### Get Project Statistics

```typescript
const statistics = await client.getStatistics();

statistics.forEach(stat => {
  console.log(`${stat.member.name}:`);
  console.log(`  Paid: $${stat.paid}`);
  console.log(`  Spent: $${stat.spent}`);
  console.log(`  Balance: $${stat.balance}`);
});
```

### Currencies

#### Get Supported Currencies

```typescript
const currencies = await client.getCurrencies();
// Returns: ['XXX', 'AED', 'AFN', 'USD', 'EUR', ...]
```

## Error Handling

The client throws `IHateMoneyError` for API errors:

```typescript
import { IHateMoneyError } from 'ihatemoney-client';

try {
  await client.getProject();
} catch (error) {
  if (error instanceof IHateMoneyError) {
    console.error('API Error:', error.message);
    console.error('Status:', error.status);
    console.error('Details:', error.details);
  }
}
```

## TypeScript Types

The library exports all TypeScript types for your convenience:

```typescript
import type {
  Project,
  Member,
  Bill,
  CreateBillInput,
  UpdateBillInput,
  MemberStatistics,
  // ... and more
} from 'ihatemoney-client';
```

## Complete Example

Here's a complete example creating a project and managing expenses:

```typescript
import { IHateMoneyClient } from 'ihatemoney-client';

async function manageExpenses() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org'
  });

  // 1. Create a new project
  const projectId = await client.createProject({
    name: 'Camping Trip 2024',
    id: 'camping-2024',
    password: 'nature-lovers',
    contact_email: 'organizer@example.com',
    default_currency: 'USD'
  });

  // 2. Set authentication
  client.setAuth({ projectId, password: 'nature-lovers' });

  // 3. Add members
  const alice = await client.addMember({ name: 'Alice' });
  const bob = await client.addMember({ name: 'Bob' });
  const charlie = await client.addMember({ name: 'Charlie' });

  // 4. Add expenses
  await client.addBill({
    what: 'Camping equipment',
    payer: alice,
    payed_for: [alice, bob, charlie],
    amount: 150.00
  });

  await client.addBill({
    what: 'Food and supplies',
    payer: bob,
    payed_for: [alice, bob, charlie],
    amount: 80.00
  });

  await client.addBill({
    what: 'Gas',
    payer: charlie,
    payed_for: [alice, bob, charlie],
    amount: 45.00
  });

  // 5. Check balances
  const stats = await client.getStatistics();
  console.log('\nExpense Summary:');
  stats.forEach(stat => {
    const status = stat.balance >= 0 ? 'gets back' : 'owes';
    console.log(
      `${stat.member.name} ${status} $${Math.abs(stat.balance).toFixed(2)}`
    );
  });

  // 6. Generate invitation link
  const { token } = await client.generateToken();
  console.log(`\nInvite link: https://ihatemoney.org/${projectId}/join/${token}`);
}

manageExpenses().catch(console.error);
```

## Browser Usage

The library works directly in browsers without any bundler:

```html
<!DOCTYPE html>
<html>
<head>
  <script type="module">
    import { IHateMoneyClient } from './node_modules/ihatemoney-client/dist/index.mjs';

    const client = new IHateMoneyClient({
      baseUrl: 'https://ihatemoney.org',
      auth: { projectId: 'demo', password: 'demo' }
    });

    const project = await client.getProject();
    console.log(project);
  </script>
</head>
<body>
  <h1>IHateMoney Demo</h1>
</body>
</html>
```

## Development

### Setup

```bash
# Install dependencies
bun install

# Run tests
bun test

# Run tests in watch mode
bun test --watch

# Build the library
bun run build

# Type check
bun run build:types
```

### Project Structure

```
ihatemoney-client/
├── src/
│   ├── index.ts          # Main entry point
│   ├── client.ts         # Client implementation
│   ├── types.ts          # TypeScript types
│   └── client.test.ts    # Tests
├── examples/
│   └── basic-usage.ts    # Usage examples
├── dist/                 # Built files (generated)
├── openapi.yaml          # OpenAPI 3.0 specification
├── package.json
├── tsconfig.json
└── README.md
```

### Running Examples

```bash
# View the examples
cat examples/basic-usage.ts

# Run a specific example (uncomment the function first)
bun run examples/basic-usage.ts
```

## OpenAPI Specification

This library includes a complete OpenAPI 3.0 specification in `openapi.yaml`. You can use it to:

- Generate client libraries in other languages
- Generate API documentation
- Test the API with tools like Swagger UI or Postman
- Validate API requests and responses

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Links

- [IHateMoney Official Site](https://ihatemoney.org)
- [IHateMoney GitHub](https://github.com/spiral-project/ihatemoney)
- [API Documentation](API.md)

## Changelog

### 1.0.0

- Initial release
- Full API coverage
- TypeScript support
- Browser and native app compatibility
- Comprehensive documentation
- Complete test suite
- OpenAPI 3.0 specification
