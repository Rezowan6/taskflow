export const cookAsync = (food: string): Promise<string> => {
	return new Promise((resolve, reject) => {
		setTimeout(() => {
			if (food === "") {
				reject(new Error("No food given"));
				return;
			}

			resolve(`Cooked ${food}`);
		}, 1000);
	});
};
