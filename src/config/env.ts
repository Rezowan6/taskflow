import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),

	HOST: z.string().default("0.0.0.0"),

	PORT: z.coerce.number().int().min(1).max(65535).default(9000),

	INSTANCE_ID: z.string().default("local"),

	DATABASE_URL: z.string().url(),
	AUTH_DATABASE_URL: z.string().url(),
	ANALYTICS_DATABASE_URL: z.string().url(),
	LOGS_DATABASE_URL: z.string().url(),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
	const errors = result.error.issues
		.map((issue) => `${issue.path.join(".")}: ${issue.message}`)
		.join("\n");

	throw new Error(`Invalid Environment Variables:\n${errors}`);
}

export const env = result.data;
