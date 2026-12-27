import { createServer } from "node:http";
import { app } from "./app";
import { env } from "./config/env";
import { closeDatabases, verifyDatabaseConnections } from "./db";

const server = createServer(app);

let isShuttingDown = false;

//? 1. Start HTTP Server
const listen = () => {
	return new Promise<void>((resolve, reject) => {
		const onError = (error: Error) => {
			server.off("listening", onListening);
			reject(error);
		};

		const onListening = () => {
			server.off("error", onError);
			resolve();
		};

		server.once("error", onError);
		server.once("listening", onListening);

		server.listen(env.PORT, env.HOST);
	});
};

//? 2. Bootstrap Application
const startServer = async () => {
	//? Check all databases first
	await verifyDatabaseConnections();

	if (isShuttingDown) return;

	//? Start HTTP server
	await listen();

	console.log(
		`[${env.INSTANCE_ID}] Server running at http://${env.HOST}:${env.PORT}`,
	);

	console.log(`Process ID: ${process.pid}`);
};

//? 3. Graceful Shutdown
const shutdown = async (signal: NodeJS.Signals) => {
	if (isShuttingDown) return;

	isShuttingDown = true;

	console.log(`\n${signal} received. Shutting down...`);

	// Force shutdown after 15 seconds
	const forceShutdownTimer = setTimeout(() => {
		console.error("Graceful shutdown timeout!");

		server.closeAllConnections();

		process.exit(1);
	}, 15_000);

	forceShutdownTimer.unref();

	try {
		// Close HTTP server first
		if (server.listening) {
			await new Promise<void>((resolve, reject) => {
				server.close((error) => {
					if (error) {
						reject(error);
					} else {
						resolve();
					}
				});
			});
		}

		// Close all database pools
		await closeDatabases();

		console.log("All connections closed successfully.");
	} catch (error) {
		console.error("Shutdown error:", error);
		process.exitCode = 1;
	} finally {
		clearTimeout(forceShutdownTimer);
	}
};

//? Handle Ctrl + C
process.once("SIGINT", () => {
	void shutdown("SIGINT");
});

//? Handle Deployment Shutdown
process.once("SIGTERM", () => {
	void shutdown("SIGTERM");
});

//? 5. Start Application
void startServer().catch(async (error: unknown) => {
	console.error("Application startup failed:", error);

	try {
		await closeDatabases();
	} catch (closeError) {
		console.error("Database cleanup failed:", closeError);
	}

	process.exitCode = 1;
});
