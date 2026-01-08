/**
 * Represents a member of a project
 */
export interface Member {
  /** Unique identifier for the member */
  id: number;
  /** Name of the member */
  name: string;
  /** Weight for bill splitting (default: 1.0) */
  weight: number;
  /** Whether the member is active in the project */
  activated: boolean;
  /** Current balance for the member */
  balance?: number;
}

/**
 * Input for creating a new member
 */
export interface CreateMemberInput {
  /** Name of the member */
  name: string;
  /** Weight for bill splitting (optional, default: 1.0) */
  weight?: number;
}

/**
 * Input for updating a member
 */
export interface UpdateMemberInput {
  /** New name for the member */
  name: string;
  /** Weight for bill splitting (optional) */
  weight?: number;
  /** Whether the member is active (optional) */
  activated?: boolean;
}

/**
 * Represents a bill/expense in a project
 */
export interface Bill {
  /** Unique identifier for the bill */
  id: number;
  /** ID of the member who paid */
  payer_id: number;
  /** List of members who owe for this bill */
  owers: Member[];
  /** Amount paid in the original currency */
  amount: number;
  /** Date of the bill (yyyy-mm-dd format) */
  date: string;
  /** Date the bill was created (yyyy-mm-dd format) */
  creation_date: string;
  /** Description of what was paid for */
  what: string;
  /** Optional external link associated with the bill */
  external_link: string;
  /** Currency code in which the amount was paid (ISO 4217) */
  original_currency: string;
  /** Amount converted to project default currency */
  converted_amount: number;
}

/**
 * Input for creating a new bill
 */
export interface CreateBillInput {
  /** Description of what was paid for */
  what: string;
  /** ID of the member who paid */
  payer: number;
  /** Array of member IDs who owe for this bill */
  payed_for: number[];
  /** Amount paid */
  amount: number;
  /** Date of the bill (yyyy-mm-dd format, optional - defaults to today) */
  date?: string;
  /** Currency code (ISO 4217, optional - defaults to project default) */
  original_currency?: string;
  /** Optional external link */
  external_link?: string;
}

/**
 * Input for updating a bill
 */
export interface UpdateBillInput {
  /** Description of what was paid for */
  what: string;
  /** ID of the member who paid */
  payer: number;
  /** Array of member IDs who owe for this bill */
  payed_for: number[];
  /** Amount paid */
  amount: number;
  /** Date of the bill (yyyy-mm-dd format) */
  date?: string;
  /** Currency code (ISO 4217) */
  original_currency?: string;
  /** Optional external link */
  external_link?: string;
}

/**
 * Represents a project
 */
export interface Project {
  /** Unique identifier for the project */
  id: string;
  /** Name of the project */
  name: string;
  /** Contact email for the project */
  contact_email: string;
  /** Default currency for the project (ISO 4217) */
  default_currency: string;
  /** List of members in the project */
  members: Member[];
}

/**
 * Input for creating a new project
 */
export interface CreateProjectInput {
  /** Project name */
  name: string;
  /** Project identifier (string without special chars or spaces) */
  id: string;
  /** Project password/private code */
  password: string;
  /** Contact email for password recovery */
  contact_email: string;
  /** Default currency (ISO 4217, optional - defaults to XXX) */
  default_currency?: string;
}

/**
 * Input for updating a project
 */
export interface UpdateProjectInput {
  /** Project name */
  name: string;
  /** Project identifier (cannot be changed) */
  id: string;
  /** Current password for verification */
  current_password: string;
  /** New password (optional) */
  password?: string;
  /** Contact email */
  contact_email: string;
  /** Default currency (ISO 4217) */
  default_currency?: string;
}

/**
 * Response when generating a project token
 */
export interface TokenResponse {
  /** Generated token for API authentication */
  token: string;
}

/**
 * Statistics for a single member
 */
export interface MemberStatistics {
  /** Member details */
  member: Member;
  /** Total amount paid by the member */
  paid: number;
  /** Total amount spent (owed) by the member */
  spent: number;
  /** Current balance (paid - spent) */
  balance: number;
}

/**
 * Authentication credentials using basic auth
 */
export interface BasicAuthCredentials {
  /** Project ID */
  projectId: string;
  /** Project password */
  password: string;
}

/**
 * Authentication credentials using bearer token
 */
export interface BearerAuthCredentials {
  /** Authentication token */
  token: string;
}

/**
 * Authentication options
 */
export type AuthCredentials = BasicAuthCredentials | BearerAuthCredentials;

/**
 * Configuration for the IHateMoney client
 */
export interface IHateMoneyClientConfig {
  /** Base URL of the IHateMoney instance */
  baseUrl: string;
  /** Authentication credentials (optional, can be set later) */
  auth?: AuthCredentials;
}

/**
 * Error response from the API
 */
export interface APIError {
  /** Error message */
  message: string;
  /** HTTP status code */
  status: number;
  /** Additional error details */
  details?: unknown;
}
