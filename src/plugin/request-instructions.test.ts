import { describe, expect, it } from "vitest";
import { prepareAntigravityRequest } from "./request.ts";

describe("request instructions", () => {
  for (const headerStyle of ["antigravity", "gemini-cli"] as const) {
    for (const wrapped of [false, true]) {
      it(`preserves instructions and tool paths for ${headerStyle}, wrapped=${wrapped}`, () => {
        const instructions = [
          "You are OpenCode. Call tools.opencode.session_move({ directory: '/project' }).",
          "You are Claude Code. Keep tools.opencode.read_mcp_resource available.",
        ];
        const contents = [{ role: "user", parts: [{ text: "Read the project." }] }];
        const request = {
          systemInstruction: {
            role: "user",
            parts: instructions.map((text) => ({ text })),
          },
          contents,
        };
        const body = wrapped ? { project: "test-project", request } : request;
        const prepared = prepareAntigravityRequest(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:streamGenerateContent",
          { method: "POST", body: JSON.stringify(body) },
          "test-token",
          "test-project",
          undefined,
          headerStyle,
        );
        const payload = JSON.parse(String(prepared.init.body)).request;
        const systemText = payload.systemInstruction.parts.map(
          (part: { text: string }) => part.text,
        ).join("\n");
        for (const text of instructions) expect(systemText).toContain(text);
        expect(payload.contents).toEqual(contents);
      });
    }
  }
});
