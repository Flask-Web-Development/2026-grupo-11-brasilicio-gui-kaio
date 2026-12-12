import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";

import type { UserLogin } from "@/types/user";

// estado e envio dos formulários de login.
// deu certo -> vai para a página inicial.
export function useLoginForm(
  login: (payload: UserLogin) => Promise<void>,
  failMessage: string,
  initialError = "",
) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ username, password });
      router.push("/");
    } catch {
      setError(failMessage);
    } finally {
      setLoading(false);
    }
  }

  return {
    username,
    setUsername,
    password,
    setPassword,
    loading,
    error,
    submit,
  };
}
