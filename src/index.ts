/**
 * IHateMoney API Client Library
 *
 * A TypeScript client for interacting with the IHateMoney API.
 * Works in browser and native applications (mobile, desktop).
 *
 * @packageDocumentation
 */

export { IHateMoneyClient, IHateMoneyError } from './client';
export type {
  IHateMoneyClientConfig,
  AuthCredentials,
  BasicAuthCredentials,
  BearerAuthCredentials,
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
  APIError,
} from './types';
