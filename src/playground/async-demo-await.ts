import { cookAsync } from "./cook";

const makeLunch = async () => {
	try {
		const rice = await cookAsync("rice");
		console.log(rice);

		const chicken = await cookAsync("chicken");
		console.log(chicken);

		const dal = await cookAsync("dal");
		console.log(dal);

		const nothing = await cookAsync("");
		console.log(nothing);
	} catch (error) {
		console.log("Problem: ", (error as Error).message);
	}
};

makeLunch();

console.log("Ami ki rice, chicken, dal hoyar age chole jabo!?");
