import { IHateMoneyClient } from 'ihatemoney-client';

const client = new IHateMoneyClient({
  baseUrl: 'https://ihatemoney.org',
  auth: { projectId: 'demo', password: 'demo' }
});

const project = await client.getProject();
const stats = await client.getStatistics();

console.log(JSON.stringify(project));
console.log(JSON.stringify(stats));
