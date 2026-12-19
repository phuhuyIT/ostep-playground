import { readFileSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync("dist/" + file, "utf8");
const page = read("index.html");
const js = read(page.match(/src="\/([^"]+\.js)"/)[1]);
const css = read(page.match(/href="\/([^"]+\.css)"/)[1]).replaceAll(
  "/land.svg",
  "data:image/svg+xml;base64," +
    Buffer.from(read("land.svg")).toString("base64"),
);
writeFileSync(
  "dist/preview.html",
  page
    .replace(/<script type="module".*?<\/script>/, "")
    .replace(/<link rel="stylesheet".*?>/, () => "<style>" + css + "</style>")
    .replace(
      "</body>",
      () =>
        "<script>" +
        js.replaceAll("</script", "<\\/script") +
        "</script></body>",
    ),
);
