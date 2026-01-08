/**
 * Basic usage examples for IHateMoney API Client
 *
 * This file demonstrates common usage patterns.
 * Note: These are examples and won't run without a valid IHateMoney instance.
 */

import { IHateMoneyClient } from '../src/index';

// Example 1: Create a client with basic authentication
async function exampleBasicAuth() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
    auth: {
      projectId: 'demo',
      password: 'demo',
    },
  });

  // Get project information
  const project = await client.getProject();
  console.log('Project:', project.name);
  console.log('Members:', project.members.length);
}

// Example 2: Create a new project
async function exampleCreateProject() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
  });

  const projectId = await client.createProject({
    name: 'Weekend Trip',
    id: 'weekend-trip',
    password: 'secret123',
    contact_email: 'admin@example.com',
    default_currency: 'USD',
  });

  console.log('Created project:', projectId);

  // Set auth for further operations
  client.setAuth({ projectId, password: 'secret123' });
}

// Example 3: Manage members
async function exampleMembers() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
    auth: { projectId: 'demo', password: 'demo' },
  });

  // Add members
  const aliceId = await client.addMember({ name: 'Alice' });
  const bobId = await client.addMember({ name: 'Bob' });
  const charlieId = await client.addMember({ name: 'Charlie' });

  console.log('Added members:', { aliceId, bobId, charlieId });

  // Get all members
  const members = await client.getMembers();
  console.log('All members:', members);

  // Update a member
  await client.updateMember(aliceId, {
    name: 'Alice Smith',
    weight: 1.5,
  });
}

// Example 4: Manage bills
async function exampleBills() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
    auth: { projectId: 'demo', password: 'demo' },
  });

  // Get members first
  const members = await client.getMembers();
  const [alice, bob, charlie] = members;

  // Add a bill
  const billId = await client.addBill({
    what: 'Dinner at restaurant',
    payer: alice.id,
    payed_for: [alice.id, bob.id, charlie.id],
    amount: 75.50,
    date: '2024-01-15',
    original_currency: 'USD',
  });

  console.log('Created bill:', billId);

  // Get all bills
  const bills = await client.getBills();
  console.log('Total bills:', bills.length);

  // Update a bill
  await client.updateBill(billId, {
    what: 'Dinner at Italian restaurant',
    payer: alice.id,
    payed_for: [alice.id, bob.id, charlie.id],
    amount: 85.00,
  });

  // Get specific bill
  const bill = await client.getBill(billId);
  console.log('Bill details:', bill);
}

// Example 5: Get statistics
async function exampleStatistics() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
    auth: { projectId: 'demo', password: 'demo' },
  });

  const statistics = await client.getStatistics();

  statistics.forEach((stat) => {
    console.log(
      `${stat.member.name}: paid $${stat.paid}, spent $${stat.spent}, balance $${stat.balance}`
    );
  });
}

// Example 6: Use bearer token authentication
async function exampleTokenAuth() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
    auth: { projectId: 'demo', password: 'demo' },
  });

  // Generate a token
  const { token } = await client.generateToken();
  console.log('Generated token:', token);

  // Create a new client with the token
  const tokenClient = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
    auth: { token },
  });

  // Use the token client
  const project = await tokenClient.getProject('demo');
  console.log('Project via token:', project.name);

  // Generate invitation link
  const inviteLink = `https://ihatemoney.org/demo/join/${token}`;
  console.log('Invitation link:', inviteLink);
}

// Example 7: Error handling
async function exampleErrorHandling() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
    auth: { projectId: 'demo', password: 'wrong-password' },
  });

  try {
    await client.getProject();
  } catch (error) {
    if (error instanceof Error) {
      console.error('Error:', error.message);
    }
  }
}

// Example 8: Get supported currencies
async function exampleCurrencies() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
  });

  const currencies = await client.getCurrencies();
  console.log('Supported currencies:', currencies);
}

// Example 9: Full workflow - create project and add expenses
async function exampleFullWorkflow() {
  const client = new IHateMoneyClient({
    baseUrl: 'https://ihatemoney.org',
  });

  // 1. Create a project
  const projectId = await client.createProject({
    name: 'Ski Weekend',
    id: 'ski-weekend-2024',
    password: 'winter-fun',
    contact_email: 'organizer@example.com',
    default_currency: 'EUR',
  });

  // 2. Set authentication
  client.setAuth({ projectId, password: 'winter-fun' });

  // 3. Add members
  const members = await Promise.all([
    client.addMember({ name: 'John' }),
    client.addMember({ name: 'Jane' }),
    client.addMember({ name: 'Mike' }),
    client.addMember({ name: 'Sarah' }),
  ]);

  console.log('Added members:', members);

  // 4. Add expenses
  await client.addBill({
    what: 'Ski lift tickets',
    payer: members[0],
    payed_for: members,
    amount: 200,
  });

  await client.addBill({
    what: 'Accommodation',
    payer: members[1],
    payed_for: members,
    amount: 400,
  });

  await client.addBill({
    what: 'Food and groceries',
    payer: members[2],
    payed_for: members,
    amount: 150,
  });

  // 5. Get statistics
  const stats = await client.getStatistics();
  console.log('\nExpense Summary:');
  stats.forEach((stat) => {
    const status = stat.balance >= 0 ? 'gets back' : 'owes';
    console.log(
      `${stat.member.name} ${status} €${Math.abs(stat.balance).toFixed(2)}`
    );
  });

  // 6. Generate invitation token
  const { token } = await client.generateToken();
  console.log(`\nInvite others: https://ihatemoney.org/${projectId}/join/${token}`);
}

// Run examples (comment out to run specific examples)
if (import.meta.main) {
  console.log('IHateMoney Client - Usage Examples\n');
  console.log('Uncomment the example functions you want to run.\n');

  // exampleBasicAuth().catch(console.error);
  // exampleCreateProject().catch(console.error);
  // exampleMembers().catch(console.error);
  // exampleBills().catch(console.error);
  // exampleStatistics().catch(console.error);
  // exampleTokenAuth().catch(console.error);
  // exampleErrorHandling().catch(console.error);
  // exampleCurrencies().catch(console.error);
  // exampleFullWorkflow().catch(console.error);
}
