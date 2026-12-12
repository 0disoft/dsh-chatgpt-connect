# Phase 0 findings

Observed on Ubuntu, 2026-12-12. DSH 0.2.2-rc.5 bundles pi-ai 1.10.0.

## Integration decision

Keep a distinct Harness route named `chatgpt-connect`. Resolve it to the canonical `openai` model provider inside the Responses transport and pin the public OpenAI base URL. Pass the selected plan credential explicitly. Do not consult API-key environment variables as a fallback. Check the final wire request again before sending.

The offline differential probe passes the same model, generated PTC definition, sampling values and dummy credential to both provider IDs. With the custom ID pi-ai emitted temperature and max_output_tokens. With openai it omitted both, used developer messages and additional_tools, and produced store=false and stream=true. A synthetic streamed function call was decoded as toolUse with the expected arguments. The test exercises the installed PTC schema generator and pi-ai serializer and decoder in isolation. It does not execute the Harness agent loop or PTC runtime.

The TypeScript transport requires code and description. Timeout and sandbox options depend on the active runtime. The live probe deliberately narrows the schema to two strings and accepts only a fixed inert challenge. Keep execution permissions in the Harness pipeline in later phases.

The shipped Harness login registry explicitly skips the openai OAuth method. The pi-ai sign-in helper expects a stable device ID and checks ID-token presence only. The local probe therefore validates the signature, issuer, audience, expiry, subject, nonce and granted scopes independently. Use the supported DSH adapter extension for production. The inspection script's private imports are diagnostics only.

## Release gate

Offline checks cover PKCE, callback state and timeout, signed identity, required scopes, catalog filtering, SSE chunking and errors, tool-result correlation and cleanup. A simulated pass cannot establish actual model access.

Live verification pending. The first Firefox attempt ended with LOGIN_TIMEOUT after 10 minutes without a matching loopback callback. No token exchange, model listing or inference occurred. This does not establish whether the workspace allows access. Confirm Business workspace selection, successful plan consent, account-specific Astra visibility, streamed responses, the tool marker and revocation. Leave production integration gated until the live test passes. A successful live probe still requires a separate end-to-end Harness test before release.

## References

- [OpenAI registration and sign-in](https://developers.openai.com/siwc/token-sharing-open-source/sign-in)
- [Models and inference](https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference)
- [Preview limitations](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations)
- [Session management](https://developers.openai.com/siwc/token-sharing-open-source/profiles-and-sessions)
- [Harness adapter cookbook](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cookbook/adding-an-llm-adapter.md)
