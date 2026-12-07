// Local preview server. Same request handler as the deployed Worker, with no
// platform cache: good enough to look at the cards and check the live fetch.

import http from "node:http";
import worker from "./worker.js";

const port = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
  try {
    const request = new Request(`http://localhost:${port}${req.url}`, {
      method: req.method,
      headers: req.headers,
    });
    const response = await worker.fetch(request, {}, { waitUntil() {} });
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    res.statusCode = 500;
    res.setHeader("content-type", "text/plain");
    res.end(String(error && error.stack ? error.stack : error));
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`solar cards on http://0.0.0.0:${port}`);
});
