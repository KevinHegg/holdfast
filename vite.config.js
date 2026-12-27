import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync, readdirSync } from "node:fs";
const notices = readdirSync("licenses")
  .map((name) => name + "\n" + readFileSync("licenses/" + name, "utf8"))
  .join("\n");
export default {
  plugins: [
    viteSingleFile(),
    {
      name: "notices",
      transformIndexHtml(html) {
        return html.replace(
          "</body>",
          '<template id="licenses">' +
            notices.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
            "</template></body>",
        );
      },
    },
  ],
  build: { target: "es2022" },
};
