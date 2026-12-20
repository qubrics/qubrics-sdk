// A minimal RFC 6455 server for SDK and CLI tests of the mailbox events socket.
// Text, close and ping frames only; no extensions.

import { createHash } from "node:crypto";
import { createServer } from "node:http";

const GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

export async function startFakeMailboxSocketServer({ refuse, refuseTimes = Infinity } = {}) {
  const connections = [];
  const waiters = [];
  const state = { refused: 0 };
  const server = createServer((_request, response) => {
    response.writeHead(404).end();
  });

  server.on("upgrade", (request, socket) => {
    if (refuse && state.refused < refuseTimes) {
      state.refused += 1;
      socket.end(`HTTP/1.1 ${refuse} Refused\r\nContent-Length: 0\r\nConnection: close\r\n\r\n`);
      return;
    }
    const accept = createHash("sha1").update(request.headers["sec-websocket-key"] + GUID).digest("base64");
    socket.write(
      "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
        `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
    );
    const connection = createConnection({ request, socket });
    connections.push(connection);
    waiters.splice(0).forEach((resolve) => resolve());
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  return {
    baseUrl: `http://127.0.0.1:${port}/api/v1`,
    connections,
    get refused() {
      return state.refused;
    },
    async connection(index) {
      while (connections.length <= index) {
        await new Promise((resolve) => waiters.push(resolve));
      }
      return connections[index];
    },
    async close() {
      for (const connection of connections) {
        connection.socket.destroy();
      }
      await new Promise((resolve) => server.close(resolve));
    },
  };
}

function createConnection({ request, socket }) {
  const messages = [];
  const waiters = [];
  let buffer = Buffer.alloc(0);
  let closed = false;

  socket.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    while (true) {
      const frame = readFrame(buffer);
      if (!frame) {
        return;
      }
      buffer = buffer.subarray(frame.length);
      if (frame.opcode === 0x1) {
        messages.push(JSON.parse(frame.payload.toString("utf8")));
        waiters.splice(0).forEach((resolve) => resolve());
      } else if (frame.opcode === 0x8) {
        if (!closed) {
          closed = true;
          socket.end(encodeFrame(0x8, frame.payload));
        }
      } else if (frame.opcode === 0x9) {
        socket.write(encodeFrame(0xa, frame.payload));
      }
    }
  });
  socket.on("error", () => undefined);

  return {
    headers: request.headers,
    url: request.url,
    messages,
    socket,
    async nextMessage() {
      const index = this.consumed ?? 0;
      while (messages.length <= index) {
        await new Promise((resolve) => waiters.push(resolve));
      }
      this.consumed = index + 1;
      return messages[index];
    },
    send(value) {
      socket.write(encodeFrame(0x1, Buffer.from(JSON.stringify(value))));
    },
    close(code, reason = "") {
      closed = true;
      const payload = Buffer.alloc(2 + Buffer.byteLength(reason));
      payload.writeUInt16BE(code, 0);
      payload.write(reason, 2);
      socket.end(encodeFrame(0x8, payload));
    },
  };
}

function readFrame(buffer) {
  if (buffer.length < 2) {
    return undefined;
  }
  const opcode = buffer[0] & 0x0f;
  const masked = (buffer[1] & 0x80) !== 0;
  let length = buffer[1] & 0x7f;
  let offset = 2;
  if (length === 126) {
    if (buffer.length < 4) return undefined;
    length = buffer.readUInt16BE(2);
    offset = 4;
  } else if (length === 127) {
    if (buffer.length < 10) return undefined;
    length = Number(buffer.readBigUInt64BE(2));
    offset = 10;
  }
  const maskOffset = offset;
  if (masked) offset += 4;
  if (buffer.length < offset + length) {
    return undefined;
  }
  const payload = Buffer.from(buffer.subarray(offset, offset + length));
  if (masked) {
    for (let index = 0; index < payload.length; index += 1) {
      payload[index] ^= buffer[maskOffset + (index % 4)];
    }
  }
  return { length: offset + length, opcode, payload };
}

function encodeFrame(opcode, payload) {
  const header = payload.length < 126
    ? Buffer.from([0x80 | opcode, payload.length])
    : Buffer.from([0x80 | opcode, 126, payload.length >> 8, payload.length & 0xff]);
  return Buffer.concat([header, payload]);
}
