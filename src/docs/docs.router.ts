import { readFileSync } from "node:fs";
import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";
import { z } from "zod";

const specPath = new URL("../../docs/openapi.yaml", import.meta.url);
const specText = readFileSync(specPath, "utf8");
const specDocument = z.record(z.string(), z.unknown()).parse(parse(specText));

export const docsRouter = Router();

docsRouter.get("/openapi.yaml", (_req, res) => {
  res.type("application/yaml").send(specText);
});
docsRouter.use("/", swaggerUi.serve, swaggerUi.setup(specDocument));
