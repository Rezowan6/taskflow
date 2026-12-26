import { cookAsync } from "./cook";

const cookTogether = async () => {
	try {
		const [rice, chicken, dal] = await Promise.all([
			cookAsync("rice"),
			cookAsync("chicken"),
			cookAsync("dal"),
		]);

		console.log(`\n ${rice} \n ${chicken} \n ${dal}`);
	} catch (error) {
		console.log("Problem: ", (error as Error).message);
	}
};

cookTogether();

console.log("Ami ki rice, chicken, dal hoyar age chole jabo!?");
