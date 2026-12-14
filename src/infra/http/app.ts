
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { httpLogger } from "../../core/logger/logger.js";
import { corsOptions } from "../../core/config/cors.js";
import { errorHandler } from "../../utils/response.js";
import { v1Routes } from "../../api/v1/v1.routes.js";
import { openApiRoutes } from "../../openapi/openapi.routes.js";
import { env } from "../../core/config/env.js";

export function createApp() {
	const app = express();
  if (env.TRUST_PROXY_HOPS > 0) app.set("trust proxy", env.TRUST_PROXY_HOPS);


	app.use(helmet());

	app.use(httpLogger);

	app.use(express.json());
	app.use(express.urlencoded({ extended: true }));

	app.use(cookieParser());

  app.use(cors({
    origin: corsOptions().origin,
    credentials: corsOptions().credentials,
    methods: [...corsOptions().methods],
    allowedHeaders: [...corsOptions().allowedHeaders],
  }));

  app.use("/api", openApiRoutes);
  app.use("/api",v1Routes);

	app.use(errorHandler);

	return app;
}

export default createApp();
