/** What an access token carries: the user, and which session (refresh-token family) it came from. */
export interface AccessClaims {
  sub: string;
  sid: string;
}
