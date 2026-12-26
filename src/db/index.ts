import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../config/env";

//? 1. Reusable Database Factory
const createDatabase = (name: string, connectionString: string) => {
	const pool = new Pool({
		connectionString,

		max: 5,
		idleTimeoutMillis: 30_000,
		connectionTimeoutMillis: 5_000,
	});

	//? Unexpected idle connection errors
	pool.on("error", (error) => {
		console.error(`[Database: ${name}] Pool Error:`, error);
	});

	//? Drizzle Instance
	const db = drizzle({
		client: pool,
		logger: env.NODE_ENV === "development",
	});

	return { db, pool };
};

//? 2. Create Four Database Connections
const main = createDatabase("main", env.DATABASE_URL);
const auth = createDatabase("auth", env.AUTH_DATABASE_URL);
const analytics = createDatabase("analytics", env.ANALYTICS_DATABASE_URL);
const logs = createDatabase("logs", env.LOGS_DATABASE_URL);

//? 3. Export Database Instances
export const mainDb = main.db;
export const authDb = auth.db;
export const analyticsDb = analytics.db;
export const logsDb = logs.db;

//? 4. Keep All Pools Together
const databasePools = [
	{ name: "main", pool: main.pool },
	{ name: "auth", pool: auth.pool },
	{ name: "analytics", pool: analytics.pool },
	{ name: "logs", pool: logs.pool },
] as const;

//? 5. Check All Database Connections
const runDatabaseChecks = async () => {
	return Promise.all(
		databasePools.map(async ({ name, pool }) => {
			try {
				await pool.query("SELECT 1");

				return {
					name,
					status: "connected" as const,
				};
			} catch (error) {
				return {
					name,
					status: "disconnected" as const,
					error,
				};
			}
		}),
	);
};

//? Public Health Check
export const getDatabaseHealth = async () => {
	const results = await runDatabaseChecks();

	return results.map(({ name, status }) => ({ name, status }));
};

//? Verify Before Server Starts
export const verifyDatabaseConnections = async () => {
	const results = await runDatabaseChecks();

	const failed = results.filter(
		(database) => database.status === "disconnected",
	);

	for (const database of failed) {
		if (database.status === "disconnected") {
			console.error(`[Database: ${database.name}]`, database.error);
		}
	}
	if (failed.length > 0) {
		throw new Error(
			`Database connection failed: ${failed
				.map((database) => database.name)
				.join(", ")}`,
		);
	}

	for (const database of results) {
		console.log(`[Database: ${database.name}] Connected`);
	}
};

//? 6. Close All Database Connections
let closePromise: Promise<void> | undefined;

export const closeDatabases = () => {
	closePromise ??= (async () => {
		const results = await Promise.allSettled(
			databasePools.map(({ pool }) => pool.end()),
		);

		const errors = results.flatMap((result) =>
			result.status === "rejected" ? [result.reason] : [],
		);

		if (errors.length > 0) {
			throw new AggregateError(errors, "Failed to close database connections");
		}
	})();

	return closePromise;
};
