import { api } from "@/lib/axios";

export type RepositoryInstallation = {
  id: string;
  github_installation_id: number;
  account_login: string;
  account_type: string;
  repository_selection: "selected" | "all";
  granted_at: string;
};

export type Repository = {
  id: string;
  installation_id: string;
  github_repository_id: number;
  owner: string;
  name: string;
  full_name: string;
  is_private: boolean;
  default_branch: string | null;
  openapi_path: string | null;
  monitoring_enabled: boolean;
  is_selected: boolean;
  granted_at: string;
  revoked_at: string | null;
  updated_at: string;
};

export type AuthorizedRepository = {
  github_repository_id: number;
  owner: string;
  name: string;
  full_name: string;
  is_private: boolean;
  default_branch: string | null;
  schema_guard_repository_id: string | null;
  openapi_path: string | null;
  monitoring_enabled: boolean;
  is_selected: boolean;
};

export type AuthorizedRepositoryPage = {
  items: AuthorizedRepository[];
  page: number;
  limit: number;
  total_count: number;
  has_more: boolean;
};

export async function fetchSavedRepositories() {
  const { data } = await api.get<Repository[]>("/v1/repositories/");
  return data;
}

export async function fetchInstallations() {
  const { data } = await api.get<RepositoryInstallation[]>(
    "/v1/repositories/installations",
  );
  return data;
}

export function beginGitHubInstallation() {
  window.open(
    `${api.defaults.baseURL}/v1/repositories/github/install`,
    "_self",
  );
}
