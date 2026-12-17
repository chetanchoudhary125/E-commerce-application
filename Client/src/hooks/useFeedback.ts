import { useCallback, useState } from "react";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

export type FeedbackType = "ok" | "info" | "err";

export interface FeedbackMessage {
  type: FeedbackType;
  text: string;
}

export function useFeedback() {
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const showSuccess = useCallback((text: string) => {
    setFeedback({ type: "ok", text });
  }, []);

  const showInfo = useCallback((text: string) => {
    setFeedback({ type: "info", text });
  }, []);

  const showError = useCallback((error: unknown) => {
    const text = typeof error === "string" ? error : getApiErrorMessage(error);
    setFeedback({ type: "err", text });
  }, []);

  const clearFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  return {
    feedback,
    showSuccess,
    showInfo,
    showError,
    clearFeedback,
  };
}
