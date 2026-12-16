import axios from "axios";

interface ApiErrorResponse {
  message?: string;
  errors?: Array<{ message?: string }>;
}

export function getAuthErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return "Something went wrong. Please try again.";
  }

  if (!error.response) {
    return "Unable to reach the server. Please check your connection.";
  }

  const data = error.response.data;
  return (
    data?.message ??
    data?.errors?.find((issue) => issue.message)?.message ??
    "Request failed. Please try again."
  );
}
