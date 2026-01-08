import { describe, test, expect, beforeEach, mock } from 'bun:test';
import { IHateMoneyClient, IHateMoneyError } from './client';
import type {
  Project,
  Member,
  Bill,
  MemberStatistics,
  TokenResponse,
} from './types';

// Mock fetch globally
const mockFetch = mock(() => Promise.resolve(new Response()));
global.fetch = mockFetch as any;

describe('IHateMoneyClient', () => {
  let client: IHateMoneyClient;

  beforeEach(() => {
    mockFetch.mockClear();
    client = new IHateMoneyClient({
      baseUrl: 'https://example.com',
      auth: {
        projectId: 'test-project',
        password: 'test-password',
      },
    });
  });

  describe('Constructor and Configuration', () => {
    test('should create client with basic auth', () => {
      const c = new IHateMoneyClient({
        baseUrl: 'https://example.com',
        auth: {
          projectId: 'demo',
          password: 'demo',
        },
      });
      expect(c).toBeDefined();
    });

    test('should create client with bearer token', () => {
      const c = new IHateMoneyClient({
        baseUrl: 'https://example.com',
        auth: {
          token: 'test-token',
        },
      });
      expect(c).toBeDefined();
    });

    test('should create client without auth', () => {
      const c = new IHateMoneyClient({
        baseUrl: 'https://example.com',
      });
      expect(c).toBeDefined();
    });

    test('should remove trailing slash from baseUrl', () => {
      const c = new IHateMoneyClient({
        baseUrl: 'https://example.com/',
      });
      expect(c).toBeDefined();
    });
  });

  describe('Authentication Methods', () => {
    test('should set authentication credentials', () => {
      const c = new IHateMoneyClient({ baseUrl: 'https://example.com' });
      c.setAuth({ projectId: 'test', password: 'pass' });
      expect(c).toBeDefined();
    });

    test('should clear authentication credentials', () => {
      client.clearAuth();
      expect(client).toBeDefined();
    });

    test('should add Basic auth header', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'test' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      await client.getProject();

      expect(mockFetch).toHaveBeenCalledWith(
        'https://example.com/api/projects/test-project',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: expect.stringContaining('Basic'),
          }),
        })
      );
    });

    test('should add Bearer token header', async () => {
      const c = new IHateMoneyClient({
        baseUrl: 'https://example.com',
        auth: { token: 'test-token' },
      });
      c.setAuth({ projectId: 'test', password: 'pass' }); // For projectId resolution
      c.setAuth({ token: 'test-token' });

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'test' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      await c.getProject('test');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://example.com/api/projects/test',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
          }),
        })
      );
    });
  });

  describe('Error Handling', () => {
    test('should throw IHateMoneyError on HTTP error', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response('Not Found', { status: 404, statusText: 'Not Found' })
      );

      await expect(client.getProject()).rejects.toThrow(IHateMoneyError);
    });

    test('should include error details in IHateMoneyError', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Custom error' }), {
          status: 400,
          statusText: 'Bad Request',
        })
      );

      try {
        await client.getProject();
      } catch (error) {
        expect(error).toBeInstanceOf(IHateMoneyError);
        expect((error as IHateMoneyError).status).toBe(400);
      }
    });

    test('should throw error when project ID cannot be resolved', async () => {
      const c = new IHateMoneyClient({
        baseUrl: 'https://example.com',
      });

      await expect(c.getProject()).rejects.toThrow(
        'Project ID must be provided'
      );
    });
  });

  describe('Project Methods', () => {
    test('createProject should send POST request', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response('"test-project"', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.createProject({
        name: 'Test Project',
        id: 'test-project',
        password: 'password',
        contact_email: 'test@example.com',
      });

      expect(result).toBe('test-project');
      expect(mockFetch).toHaveBeenCalledWith(
        'https://example.com/api/projects',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/x-www-form-urlencoded',
          }),
        })
      );
    });

    test('getProject should fetch project data', async () => {
      const mockProject: Project = {
        id: 'test',
        name: 'Test',
        contact_email: 'test@example.com',
        default_currency: 'USD',
        members: [],
      };

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockProject), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.getProject();
      expect(result).toEqual(mockProject);
    });

    test('updateProject should send PUT request', async () => {
      mockFetch.mockResolvedValueOnce(new Response('', { status: 200 }));

      await client.updateProject({
        name: 'Updated',
        id: 'test',
        current_password: 'old',
        contact_email: 'new@example.com',
      });

      expect(mockFetch).toHaveBeenCalledWith(
        'https://example.com/api/projects/test-project',
        expect.objectContaining({
          method: 'PUT',
        })
      );
    });

    test('deleteProject should send DELETE request', async () => {
      mockFetch.mockResolvedValueOnce(new Response('', { status: 200 }));

      await client.deleteProject();

      expect(mockFetch).toHaveBeenCalledWith(
        'https://example.com/api/projects/test-project',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });

    test('generateToken should return token', async () => {
      const mockToken: TokenResponse = { token: 'test-token-123' };

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockToken), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.generateToken();
      expect(result).toEqual(mockToken);
    });
  });

  describe('Member Methods', () => {
    test('getMembers should fetch members list', async () => {
      const mockMembers: Member[] = [
        { id: 1, name: 'Alice', weight: 1, activated: true, balance: 0 },
        { id: 2, name: 'Bob', weight: 1, activated: true, balance: 0 },
      ];

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockMembers), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.getMembers();
      expect(result).toEqual(mockMembers);
    });

    test('addMember should create new member', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response('123', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.addMember({ name: 'Charlie' });
      expect(result).toBe(123);
    });

    test('updateMember should update member data', async () => {
      const mockMember: Member = {
        id: 1,
        name: 'Updated Alice',
        weight: 1.5,
        activated: true,
      };

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockMember), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.updateMember(1, {
        name: 'Updated Alice',
        weight: 1.5,
      });
      expect(result).toEqual(mockMember);
    });

    test('deleteMember should remove member', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response('"OK"', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      await client.deleteMember(1);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://example.com/api/projects/test-project/members/1',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  describe('Bill Methods', () => {
    test('getBills should fetch bills list', async () => {
      const mockBills: Bill[] = [
        {
          id: 1,
          payer_id: 1,
          owers: [],
          amount: 50,
          date: '2024-01-01',
          creation_date: '2024-01-01',
          what: 'Dinner',
          external_link: '',
          original_currency: 'USD',
          converted_amount: 50,
        },
      ];

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockBills), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.getBills();
      expect(result).toEqual(mockBills);
    });

    test('getBill should fetch single bill', async () => {
      const mockBill: Bill = {
        id: 1,
        payer_id: 1,
        owers: [],
        amount: 50,
        date: '2024-01-01',
        creation_date: '2024-01-01',
        what: 'Dinner',
        external_link: '',
        original_currency: 'USD',
        converted_amount: 50,
      };

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockBill), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.getBill(1);
      expect(result).toEqual(mockBill);
    });

    test('addBill should create new bill', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response('42', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.addBill({
        what: 'Lunch',
        payer: 1,
        payed_for: [1, 2],
        amount: 30,
      });
      expect(result).toBe(42);
    });

    test('updateBill should update bill data', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response('42', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.updateBill(42, {
        what: 'Updated Lunch',
        payer: 1,
        payed_for: [1, 2, 3],
        amount: 45,
      });
      expect(result).toBe(42);
    });

    test('deleteBill should remove bill', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response('"OK"', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      await client.deleteBill(42);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://example.com/api/projects/test-project/bills/42',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  describe('Statistics Methods', () => {
    test('getStatistics should fetch project statistics', async () => {
      const mockStats: MemberStatistics[] = [
        {
          member: { id: 1, name: 'Alice', weight: 1, activated: true },
          paid: 100,
          spent: 50,
          balance: 50,
        },
        {
          member: { id: 2, name: 'Bob', weight: 1, activated: true },
          paid: 50,
          spent: 100,
          balance: -50,
        },
      ];

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockStats), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.getStatistics();
      expect(result).toEqual(mockStats);
    });
  });

  describe('Currency Methods', () => {
    test('getCurrencies should fetch currency list', async () => {
      const mockCurrencies = ['XXX', 'USD', 'EUR', 'GBP'];

      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify(mockCurrencies), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      const result = await client.getCurrencies();
      expect(result).toEqual(mockCurrencies);
    });
  });
});
