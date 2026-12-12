import {
  api,
  form,
  verifyIdentity,
  verifyScopes,
  type authorize,
} from "./auth.ts";
import { probe } from "./inference.ts";

// One disposable test grant. Do not share it with DSH, Codex or the browser.
export async function verifySession(
  pending: ReturnType<typeof authorize>,
  { client, code }: { client: string; code: string },
  {
    post = form,
    verify = verifyIdentity,
    runProbe = probe,
    report = console.log,
  } = {},
) {
  const r = await post("token", {
    grant_type: "authorization_code",
    client_id: client,
    code,
    code_verifier: pending.verifier,
    redirect_uri: pending.redirect,
    resource: api,
  });
  if (!r.ok) throw Error("TOKEN_HTTP_" + r.status);
  const token = await r.json();
  try {
    const id = await verify(token.id_token, client, pending.nonce);
    report("identity_verified=true");
    const auth = id["https://api.openai.com/auth"] as
      Record<string, unknown> | undefined;
    report(
      "business_claim=" +
        (["team", "business"].includes(String(auth?.chatgpt_plan_type))
          ? "present"
          : "unconfirmed"),
    );
    verifyScopes(token);
    if (
      !token.access_token ||
      token.token_type?.toLowerCase() !== "bearer" ||
      (token.client_id && token.client_id !== client)
    )
      throw Error("TOKEN_INVALID");
    report("plan_permission=true");
    await runProbe(token.access_token);
  } finally {
    const revoked =
      token.refresh_token &&
      (await post("revoke", {
        token: token.refresh_token,
        token_type_hint: "refresh_token",
        client_id: client,
      })
        .then((r) => r.status === 200)
        .catch(() => false));

    report("revocation=" + (revoked ? "confirmed" : "unconfirmed"));
  }
}
