/** The fields of GitHub's `GET /user` response that this app displays. */
export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  company: string | null;
  /** Null unless the user has made an address public. */
  email: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

/** Carried in `?error=` so the signed-out page can explain what failed. */
export type AuthError =
  | "denied"
  | "state"
  | "exchange"
  | "profile"
  | "provider";
