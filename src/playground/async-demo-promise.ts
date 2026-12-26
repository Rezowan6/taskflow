import { cookAsync } from "./cook";

cookAsync("rice")
	.then((rice) => {
		console.log(rice);
		return cookAsync("Chicken");
	})
	.then((chicken) => {
		console.log(chicken);
		return cookAsync("dal");
	})
	.then((dal) => console.log(dal))
	.catch((error) => console.log(error));

cookAsync("")
	.then((result) => console.log(result))
	.catch((error) => console.log("Problem:", error.message));

console.log("Ami age gelam, rice, chicken, dal hoyar time nai!");
