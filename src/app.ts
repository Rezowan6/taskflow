import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Request, type Response } from "express";
import { env } from "./config/env";
import { getDatabaseHealth } from "./db";

export const app = express();

//? CORS
const crosOptions = {
	origin: ["http://localhost:3000"],
	optionsSuccessStatus: 200,
};
app.use(cors(crosOptions));

//? App Server Identity
app.use((_req, res, next) => {
	res.setHeader("X-Instance-ID", env.INSTANCE_ID);
	next();
});

//? Middlewares
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

//? Root Route
app.get("/", (_req: Request, res: Response) => {
	res.status(200).json({
		success: true,
		message: "Taskflow API is running",
	});
});

//? Liveness Check
app.get("/health", (_req: Request, res: Response) => {
	res.status(200).json({
		success: true,
		status: "healthy",
		instanceId: env.INSTANCE_ID,
		processId: process.pid,
		uptime: process.uptime(),
	});
});

//? Readiness Check
app.get("/ready", async (_req: Request, res: Response) => {
	const databases = await getDatabaseHealth();

	const isReady = databases.every(
		(database) => database.status === "connected",
	);

	res.status(isReady ? 200 : 503).json({
		success: isReady,
		status: isReady ? "ready" : "not_ready",
		databases,
	});
});
