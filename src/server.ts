import { app } from "./app";
import { env } from "./config/env";

const bootstrap = async () => {
	app.listen(env.PORT, (error) => {
		if (error) {
			console.error("Failed to start server: ", error);
			process.exit(1);
		}
		console.log(`Server runnign on http://localhost:${env.PORT}`);
	});
};

bootstrap();
