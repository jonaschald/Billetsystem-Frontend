// Beskriver svaret fra backenden ved login
export interface LoginSvar {
  token: string;
  navn: string;
  rolle: string;
}
