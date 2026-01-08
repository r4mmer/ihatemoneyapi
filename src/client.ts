import type {
  IHateMoneyClientConfig,
  AuthCredentials,
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  TokenResponse,
  Member,
  CreateMemberInput,
  UpdateMemberInput,
  Bill,
  CreateBillInput,
  UpdateBillInput,
  MemberStatistics,
} from './types';

/**
 * Custom error class for API errors
 */
export class IHateMoneyError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'IHateMoneyError';
  }
}

/**
 * IHateMoney API Client
 *
 * A TypeScript client for interacting with the IHateMoney API.
 * Supports both browser and native applications (mobile, desktop).
 *
 * @example
 * ```typescript
 * // Using basic authentication
 * const client = new IHateMoneyClient({
 *   baseUrl: 'https://ihatemoney.org',
 *   auth: {
 *     projectId: 'demo',
 *     password: 'demo'
 *   }
 * });
 *
 * // Get project info
 * const project = await client.getProject();
 *
 * // Using bearer token
 * const clientWithToken = new IHateMoneyClient({
 *   baseUrl: 'https://ihatemoney.org',
 *   auth: {
 *     token: 'your-token-here'
 *   }
 * });
 * ```
 */
export class IHateMoneyClient {
  private baseUrl: string;
  private auth?: AuthCredentials;

  /**
   * Creates a new IHateMoney API client
   *
   * @param config - Client configuration
   * @param config.baseUrl - Base URL of the IHateMoney instance
   * @param config.auth - Authentication credentials (optional, can be set later)
   */
  constructor(config: IHateMoneyClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.auth = config.auth;
  }

  /**
   * Sets the authentication credentials for the client
   *
   * @param auth - Authentication credentials (basic auth or bearer token)
   *
   * @example
   * ```typescript
   * client.setAuth({ projectId: 'demo', password: 'demo' });
   * // or
   * client.setAuth({ token: 'your-token' });
   * ```
   */
  setAuth(auth: AuthCredentials): void {
    this.auth = auth;
  }

  /**
   * Clears the authentication credentials
   */
  clearAuth(): void {
    this.auth = undefined;
  }

  /**
   * Makes an HTTP request to the API
   *
   * @private
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    // Add authentication header
    if (this.auth) {
      if ('token' in this.auth) {
        headers['Authorization'] = `Bearer ${this.auth.token}`;
      } else if ('projectId' in this.auth && 'password' in this.auth) {
        const credentials = btoa(`${this.auth.projectId}:${this.auth.password}`);
        headers['Authorization'] = `Basic ${credentials}`;
      }
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      let errorDetails: unknown;

      try {
        errorDetails = await response.json();
        if (typeof errorDetails === 'object' && errorDetails !== null && 'message' in errorDetails) {
          errorMessage = String(errorDetails.message);
        }
      } catch {
        // If parsing JSON fails, use the status text
      }

      throw new IHateMoneyError(errorMessage, response.status, errorDetails);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return response.json();
    }

    // For non-JSON responses (like simple strings or IDs)
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      return text as T;
    }
  }

  // ==================== Project Methods ====================

  /**
   * Creates a new project
   *
   * Note: This method does not require authentication as it creates a new project.
   *
   * @param input - Project creation parameters
   * @returns The normalized project ID
   *
   * @example
   * ```typescript
   * const projectId = await client.createProject({
   *   name: 'Weekend Trip',
   *   id: 'weekend-trip',
   *   password: 'secret123',
   *   contact_email: 'admin@example.com',
   *   default_currency: 'USD'
   * });
   * console.log(projectId); // 'weekendtrip' (normalized)
   * ```
   */
  async createProject(input: CreateProjectInput): Promise<string> {
    const body = new URLSearchParams();
    body.append('name', input.name);
    body.append('id', input.id);
    body.append('password', input.password);
    body.append('contact_email', input.contact_email);
    if (input.default_currency) {
      body.append('default_currency', input.default_currency);
    }

    return this.request<string>('/api/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
  }

  /**
   * Gets information about a project
   *
   * Requires authentication.
   *
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns Project information including members
   *
   * @example
   * ```typescript
   * const project = await client.getProject();
   * console.log(project.name, project.members);
   * ```
   */
  async getProject(projectId?: string): Promise<Project> {
    const id = this.resolveProjectId(projectId);
    return this.request<Project>(`/api/projects/${id}`);
  }

  /**
   * Updates a project's settings
   *
   * Requires authentication. The current password must be provided for security.
   * Note: The project ID cannot be changed.
   *
   * @param input - Project update parameters
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   *
   * @example
   * ```typescript
   * await client.updateProject({
   *   name: 'Updated Weekend Trip',
   *   id: 'weekend-trip',
   *   current_password: 'secret123',
   *   password: 'newsecret456',
   *   contact_email: 'newemail@example.com'
   * });
   * ```
   */
  async updateProject(
    input: UpdateProjectInput,
    projectId?: string
  ): Promise<void> {
    const id = this.resolveProjectId(projectId);
    const body = new URLSearchParams();
    body.append('name', input.name);
    body.append('id', input.id);
    body.append('current_password', input.current_password);
    if (input.password) {
      body.append('password', input.password);
    }
    body.append('contact_email', input.contact_email);
    if (input.default_currency) {
      body.append('default_currency', input.default_currency);
    }

    await this.request<void>(`/api/projects/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
  }

  /**
   * Deletes a project
   *
   * Requires authentication. This action is irreversible.
   *
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   *
   * @example
   * ```typescript
   * await client.deleteProject();
   * ```
   */
  async deleteProject(projectId?: string): Promise<void> {
    const id = this.resolveProjectId(projectId);
    await this.request<void>(`/api/projects/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Generates an authentication token for the project
   *
   * Requires authentication. The token can be used for API authentication
   * or to create invitation links. Note: Store tokens securely as they
   * provide almost full access to the project.
   *
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns Token response containing the generated token
   *
   * @example
   * ```typescript
   * const { token } = await client.generateToken();
   * console.log(`Invitation link: ${baseUrl}/${projectId}/join/${token}`);
   * ```
   */
  async generateToken(projectId?: string): Promise<TokenResponse> {
    const id = this.resolveProjectId(projectId);
    return this.request<TokenResponse>(`/api/projects/${id}/token`);
  }

  // ==================== Member Methods ====================

  /**
   * Gets all members of a project
   *
   * Requires authentication.
   *
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns Array of project members
   *
   * @example
   * ```typescript
   * const members = await client.getMembers();
   * members.forEach(m => console.log(m.name, m.balance));
   * ```
   */
  async getMembers(projectId?: string): Promise<Member[]> {
    const id = this.resolveProjectId(projectId);
    return this.request<Member[]>(`/api/projects/${id}/members`);
  }

  /**
   * Adds a new member to the project
   *
   * Requires authentication.
   *
   * @param input - Member creation parameters
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns The ID of the created member
   *
   * @example
   * ```typescript
   * const memberId = await client.addMember({ name: 'Alice' });
   * console.log(`Created member with ID: ${memberId}`);
   * ```
   */
  async addMember(
    input: CreateMemberInput,
    projectId?: string
  ): Promise<number> {
    const id = this.resolveProjectId(projectId);
    const body = new URLSearchParams();
    body.append('name', input.name);
    if (input.weight !== undefined) {
      body.append('weight', input.weight.toString());
    }

    return this.request<number>(`/api/projects/${id}/members`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
  }

  /**
   * Updates a member's information
   *
   * Requires authentication.
   *
   * @param memberId - ID of the member to update
   * @param input - Member update parameters
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns Updated member information
   *
   * @example
   * ```typescript
   * const updated = await client.updateMember(123, {
   *   name: 'Alice Smith',
   *   weight: 1.5
   * });
   * ```
   */
  async updateMember(
    memberId: number,
    input: UpdateMemberInput,
    projectId?: string
  ): Promise<Member> {
    const id = this.resolveProjectId(projectId);
    const body = new URLSearchParams();
    body.append('name', input.name);
    if (input.weight !== undefined) {
      body.append('weight', input.weight.toString());
    }
    if (input.activated !== undefined) {
      body.append('activated', input.activated.toString());
    }

    return this.request<Member>(`/api/projects/${id}/members/${memberId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
  }

  /**
   * Deletes a member from the project
   *
   * Requires authentication.
   *
   * @param memberId - ID of the member to delete
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   *
   * @example
   * ```typescript
   * await client.deleteMember(123);
   * ```
   */
  async deleteMember(memberId: number, projectId?: string): Promise<void> {
    const id = this.resolveProjectId(projectId);
    await this.request<void>(`/api/projects/${id}/members/${memberId}`, {
      method: 'DELETE',
    });
  }

  // ==================== Bill Methods ====================

  /**
   * Gets all bills for a project
   *
   * Requires authentication.
   *
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns Array of bills
   *
   * @example
   * ```typescript
   * const bills = await client.getBills();
   * bills.forEach(b => console.log(b.what, b.amount));
   * ```
   */
  async getBills(projectId?: string): Promise<Bill[]> {
    const id = this.resolveProjectId(projectId);
    return this.request<Bill[]>(`/api/projects/${id}/bills`);
  }

  /**
   * Gets a specific bill by ID
   *
   * Requires authentication.
   *
   * @param billId - ID of the bill to retrieve
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns Bill information
   *
   * @example
   * ```typescript
   * const bill = await client.getBill(42);
   * console.log(bill.what, bill.amount, bill.owers);
   * ```
   */
  async getBill(billId: number, projectId?: string): Promise<Bill> {
    const id = this.resolveProjectId(projectId);
    return this.request<Bill>(`/api/projects/${id}/bills/${billId}`);
  }

  /**
   * Creates a new bill
   *
   * Requires authentication.
   *
   * @param input - Bill creation parameters
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns The ID of the created bill
   *
   * @example
   * ```typescript
   * const billId = await client.addBill({
   *   what: 'Dinner at restaurant',
   *   payer: 1,
   *   payed_for: [1, 2, 3],
   *   amount: 75.50,
   *   date: '2024-01-15',
   *   original_currency: 'USD'
   * });
   * ```
   */
  async addBill(input: CreateBillInput, projectId?: string): Promise<number> {
    const id = this.resolveProjectId(projectId);
    const body = new URLSearchParams();
    body.append('what', input.what);
    body.append('payer', input.payer.toString());
    input.payed_for.forEach((owerId) => {
      body.append('payed_for', owerId.toString());
    });
    body.append('amount', input.amount.toString());
    if (input.date) {
      body.append('date', input.date);
    }
    if (input.original_currency) {
      body.append('original_currency', input.original_currency);
    }
    if (input.external_link) {
      body.append('external_link', input.external_link);
    }

    return this.request<number>(`/api/projects/${id}/bills`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
  }

  /**
   * Updates an existing bill
   *
   * Requires authentication.
   *
   * @param billId - ID of the bill to update
   * @param input - Bill update parameters
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns The ID of the updated bill
   *
   * @example
   * ```typescript
   * await client.updateBill(42, {
   *   what: 'Updated dinner description',
   *   payer: 1,
   *   payed_for: [1, 2, 3, 4],
   *   amount: 85.00
   * });
   * ```
   */
  async updateBill(
    billId: number,
    input: UpdateBillInput,
    projectId?: string
  ): Promise<number> {
    const id = this.resolveProjectId(projectId);
    const body = new URLSearchParams();
    body.append('what', input.what);
    body.append('payer', input.payer.toString());
    input.payed_for.forEach((owerId) => {
      body.append('payed_for', owerId.toString());
    });
    body.append('amount', input.amount.toString());
    if (input.date) {
      body.append('date', input.date);
    }
    if (input.original_currency) {
      body.append('original_currency', input.original_currency);
    }
    if (input.external_link) {
      body.append('external_link', input.external_link);
    }

    return this.request<number>(`/api/projects/${id}/bills/${billId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
  }

  /**
   * Deletes a bill
   *
   * Requires authentication.
   *
   * @param billId - ID of the bill to delete
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   *
   * @example
   * ```typescript
   * await client.deleteBill(42);
   * ```
   */
  async deleteBill(billId: number, projectId?: string): Promise<void> {
    const id = this.resolveProjectId(projectId);
    await this.request<void>(`/api/projects/${id}/bills/${billId}`, {
      method: 'DELETE',
    });
  }

  // ==================== Statistics Methods ====================

  /**
   * Gets statistics for the project
   *
   * Requires authentication. Returns statistics for each member including
   * total amount paid, total amount spent, and balance.
   *
   * @param projectId - Optional project ID (uses auth credentials if not provided)
   * @returns Array of member statistics
   *
   * @example
   * ```typescript
   * const stats = await client.getStatistics();
   * stats.forEach(s => {
   *   console.log(`${s.member.name}: paid ${s.paid}, spent ${s.spent}, balance ${s.balance}`);
   * });
   * ```
   */
  async getStatistics(projectId?: string): Promise<MemberStatistics[]> {
    const id = this.resolveProjectId(projectId);
    return this.request<MemberStatistics[]>(`/api/projects/${id}/statistics`);
  }

  // ==================== Currency Methods ====================

  /**
   * Gets the list of supported currencies
   *
   * Does not require authentication.
   *
   * @returns Array of ISO 4217 currency codes
   *
   * @example
   * ```typescript
   * const currencies = await client.getCurrencies();
   * console.log(currencies); // ['XXX', 'AED', 'AFN', ...]
   * ```
   */
  async getCurrencies(): Promise<string[]> {
    return this.request<string[]>('/api/currencies');
  }

  // ==================== Helper Methods ====================

  /**
   * Resolves the project ID from parameter or auth credentials
   *
   * @private
   */
  private resolveProjectId(projectId?: string): string {
    if (projectId) {
      return projectId;
    }

    if (this.auth && 'projectId' in this.auth) {
      return this.auth.projectId;
    }

    throw new Error(
      'Project ID must be provided either as parameter or in auth credentials'
    );
  }
}
