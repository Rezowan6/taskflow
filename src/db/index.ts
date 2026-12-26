import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../config/env";

//? Reusable Database Factory
const createDatabase = (connectionString: string) => {
	const pool = new Pool({
		connectionString,

		max: 5,
		idleTimeoutMillis: 30_000,
		connectionTimeoutMillis: 5_000,
	});

	pool.on("error", (error) => {
		console.error("Unexpected Database Pool Error:", error);
	});

	const db = drizzle({
		client: pool,
		logger: env.NODE_ENV === "development",
	});

	return { db, pool };
};

//? Create Database Connections
const main = createDatabase(env.DATABASE_URL);
const auth = createDatabase(env.AUTH_DATABASE_URL);
const analytics = createDatabase(env.ANALYTICS_DATABASE_URL);
const logs = createDatabase(env.LOGS_DATABASE_URL);

//? Export Database Instances
export const mainDb = main.db;
export const authDb = auth.db;
export const analyticsDb = analytics.db;
export const logsDb = logs.db;

//? Close All Connections
export const closeDatabases = async () => {
	await Promise.all([
		main.pool.end(),
		auth.pool.end(),
		analytics.pool.end(),
		logs.pool.end(),
	]);
};
