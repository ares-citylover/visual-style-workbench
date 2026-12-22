import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat} from "node:fs/promises";
import {dirname, resolve, sep} from "node:path";
import {fileURLToPath} from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.STYLE_LIBRARY_PORT || 8788);
const origin = "http://127.0.0.1:" + port;
const key = process.env.OPENAI_API_KEY?.trim();
const model = "gpt-image-2";
const sizes = new Set(["1024x1024", "1536x1024", "1024x1536"]);
let running = false;

function json(response, status, body) {
  response.writeHead(status, {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});
  response.end(JSON.stringify(body));
}

const server = createServer(async (request, response) => {
  try {
    if (request.headers.host !== "127.0.0.1:" + port) return json(response, 403, {error:"请使用启动器显示的本地地址。"});
    const path = new URL(request.url, origin).pathname;
    if (path === "/api/status" && request.method === "GET") return json(response, 200, {configured:!!key, model});
    if (path === "/api/generate" && request.method === "POST") {
      if (request.headers.origin !== origin || request.headers["content-type"] !== "application/json") {
        return json(response, 403, {error:"请从本地工作台发起出图。"});
      }
      if (!key) return json(response, 503, {error:"尚未配置 OpenAI API。"});
      if (running) return json(response, 409, {error:"已有一张正在生成，请等图返回。"});
      running = true;
      try {
        let body = "";
        for await (const chunk of request.setEncoding("utf8")) {
          body += chunk;
          if (Buffer.byteLength(body) > 40000) return json(response, 413, {error:"提示词过长。"});
        }
        let input;
        try { input = JSON.parse(body); } catch { return json(response, 400, {error:"无法读取出图请求。"}); }
        if (typeof input?.prompt !== "string" || !input.prompt.trim() || input.prompt.length > 10000 || !sizes.has(input.size)) {
          return json(response, 400, {error:"请检查提示词和画幅。"});
        }
        const upstream = await fetch("https://api.openai.com/v1/images/generations", {
          method:"POST",
          headers:{"Authorization":"Bearer " + key,"Content-Type":"application/json"},
          body:JSON.stringify({model,prompt:input.prompt,size:input.size,n:1,quality:"low",output_format:"jpeg"}),
          signal:AbortSignal.timeout(180000)
        });
        const data = await upstream.json();
        if (!upstream.ok) {
          const message = upstream.status === 401 ? "OpenAI API 密钥无效。"
            : upstream.status === 429 ? "OpenAI API 额度不足或请求过多，请检查账户。"
            : upstream.status === 403 ? "此 API 账户当前无权使用出图模型。"
            : upstream.status === 400 ? "图像服务拒绝了请求，请检查提示词或所选画幅。"
            : "图像服务暂时无法处理请求。";
          return json(response, 502, {error:message});
        }
        const image = data?.data?.[0]?.b64_json;
        if (!image || !/^[A-Za-z0-9+/=]+$/.test(image)) return json(response, 502, {error:"图像服务未返回可读取的图片。"});
        return json(response, 200, {image:"data:image/jpeg;base64,"+image, model});
      } finally { running = false; }
    }
    if (request.method !== "GET" && request.method !== "HEAD") return json(response, 405, {error:"此地址仅供读取。"});
    let relative = path === "/" ? "index.html" : path.slice(1);
    const type = {
      "index.html":"text/html; charset=utf-8",
      "recommendations.js":"text/javascript; charset=utf-8",
      "guide.js":"text/javascript; charset=utf-8",
      "guide.css":"text/css; charset=utf-8",
      "studio.js":"text/javascript; charset=utf-8",
      "studio-fusion.js":"text/javascript; charset=utf-8",
      "studio.css":"text/css; charset=utf-8",
      "fusion-samples.js":"text/javascript; charset=utf-8",
      "fusion-workspace.js":"text/javascript; charset=utf-8"
    }[relative] || (/^(thumbs|fusion-samples)\/\d+(?:-\d+)?\.jpg$/.test(relative) ? "image/jpeg"
      : /^purpose-samples\/[a-z]+-\d+-\d+\.jpg$/.test(relative) ? "image/jpeg"
      : /^thumbs\/\d+-\d+\.gif$/.test(relative) ? "image/gif" : "");
    const file = resolve(root, relative);
    if (!type || !file.startsWith(root + sep)) return json(response, 404, {error:"找不到文件。"});
    const info = await stat(file).catch(() => null);
    if (!info?.isFile()) return json(response, 404, {error:"找不到文件。"});
    response.writeHead(200, {"Content-Type":type,"Content-Length":info.size,"X-Content-Type-Options":"nosniff"});
    if (request.method === "HEAD") return response.end();
    const stream = createReadStream(file);
    stream.on("error", () => response.destroy());
    stream.pipe(response);
  } catch {
    if (!response.headersSent) json(response, 502, {error:"出图服务连接失败，请稍后重试。"});
    else response.destroy();
  }
});

server.listen(port, "127.0.0.1", () => console.log("视觉风格工作台 " + origin));
