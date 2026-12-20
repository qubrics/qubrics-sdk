import assert from "node:assert/strict";
import test from "node:test";
import * as sendmux from "@qubrics/sdk";

for (const [surface, apiKey, endpoint] of [
  ["management", "smx_root_test", "/me"],
  ["mailbox", "smx_mbx_test", "/mailbox/connection"],
  ["sending", "smx_mbx_test", "/me"],
]) {
  test(`${surface} connection uses the authenticated GET and returns metadata`, async () => {
    const sdk = sendmux[surface];
    const response = {
      ok: true,
      data: {
        team: { id: "team_test", name: "Fixture team" },
        credential: { id: "key_test", type: "api_key", name: null },
        label: "Fixture team",
        permissions: [],
        mailboxes: [],
      },
      meta: { request_id: "req_test" },
    };
    const requests = [];
    const factory = sdk[`create${surface[0].toUpperCase()}${surface.slice(1)}Client`];
    const client = factory({
      apiKey,
      fetch: async (request) => {
        requests.push(request);
        return Response.json(response);
      },
    });

    const result = await sdk[`${surface}GetConnection`]({ client });

    assert.deepEqual(result.data, response);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, surface === "sending" ? `https://smtp.qubrics.com/api/v1${endpoint}` : `https://api.qubrics.com/v1${endpoint}`);
    assert.equal(requests[0].method, "GET");
    assert.equal(requests[0].headers.get("Authorization"), `Bearer ${apiKey}`);
    assert.equal(requests[0].body, null);
  });
}
