import type {
  ActivateAccountInput,
  ChangePasswordInput,
  DemoLoginInput,
  LoginInput,
  PublicUser,
  RegisterInput,
  RegisterResult,
  RequestActivationInput,
  RequestPasswordResetInput,
  ResetPasswordInput,
  Session,
} from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function login(client: ApiClient, body: LoginInput): Promise<Session> {
  return client.call("POST", "/auth/login", body);
}

/** Empty unless the API runs with demo login on. */
export function fetchDemoAccounts(client: ApiClient): Promise<PublicUser[]> {
  return client.call("GET", "/auth/demo");
}

export function demoLogin(client: ApiClient, body: DemoLoginInput): Promise<Session> {
  return client.call("POST", "/auth/demo", body);
}

/** Creates the account and emails the activation link; there is no session yet. */
export function register(client: ApiClient, body: RegisterInput): Promise<RegisterResult> {
  return client.call("POST", "/auth/register", body);
}

/** Opens the emailed link: activates the account and logs it in. */
export function activateAccount(client: ApiClient, body: ActivateAccountInput): Promise<Session> {
  return client.call("POST", "/auth/activate", body);
}

/** Answers the same whether or not an account is waiting for activation. */
export function requestActivation(client: ApiClient, body: RequestActivationInput): Promise<void> {
  return client.call("POST", "/auth/activation", body);
}

/** Ends this device's session and clears the refresh cookie. */
export function logout(client: ApiClient): Promise<void> {
  return client.call("POST", "/auth/logout");
}

export function changePassword(client: ApiClient, body: ChangePasswordInput): Promise<void> {
  return client.call("POST", "/auth/password", body);
}

/** Answers the same whether or not an account has the email, so it can't be used to find accounts. */
export function requestPasswordReset(client: ApiClient, body: RequestPasswordResetInput): Promise<void> {
  return client.call("POST", "/auth/password-reset", body);
}

export function resetPassword(client: ApiClient, body: ResetPasswordInput): Promise<void> {
  return client.call("POST", "/auth/password-reset/confirm", body);
}
