import type { FastifyInstance } from "fastify";

import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import Fastify from "fastify";
import { healthRoutes } from "@/routes/health";
import { errorHandler } from "@/utils/errorHandler";

/**
 * Whether to register the Swagger/OpenAPI docs (`/docs`).
 *
 * `DOCS_ENABLED` overrides explicitly (`true`/`1` on, `false`/`0` off); when unset it defaults to
 * **on outside production and off in production**. The production gateway runs the middleware with
 * `NODE_ENV=production`, so the docs stay off on a deploy unless `DOCS_ENABLED=true` is set.
 * The gateway parses the same flag the same way to decide whether to proxy `/docs` — keep the two in
 * sync (see `packages/gateway/server.js`).
 */
export function docsEnabled(): boolean {
  const flag = process.env.DOCS_ENABLED;
  if (flag === undefined || flag === "") return process.env.NODE_ENV !== "production";
  return flag === "true" || flag === "1";
}

/** Build and configure the Fastify application (without starting it). */
export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? "info",
      ...(process.env.NODE_ENV !== "production" && {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "HH:MM:ss.l",
            ignore: "pid,hostname",
          },
        },
      }),
    },
  });

  // Single error envelope for the whole API. Routes `throw` an `AppError` (or let a Fastify
  // schema-validation error bubble); the handler serializes it to `{ message, code, statusCode,
  // params? }` so the client can show `message` and branch on `code`.
  app.setErrorHandler(errorHandler);

  await app.register(cors, {
    origin: true,
  });

  if (docsEnabled()) {
    await app.register(swagger, {
      openapi: {
        info: {
          title: "App API",
          version: "0.1.0",
        },
        tags: [
          {
            name: "health",
            description: "Service health",
          },
        ],
      },
    });
    await app.register(swaggerUi, {
      routePrefix: "/docs",
    });
  }

  // Log params / query / body at debug level so `LOG_LEVEL=debug` surfaces request detail
  // without polluting the default info output.
  app.addHook("preHandler", (req, _reply, done) => {
    req.log.debug(
      {
        params: req.params,
        query: req.query,
        ...(req.body !== undefined && {
          body: req.body,
        }),
      },
      "route detail",
    );
    done();
  });

  await app.register(healthRoutes);

  return app;
}
