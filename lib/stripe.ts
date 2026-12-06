import Stripe from "stripe";

let cachedKey: string | undefined = undefined;
let cachedEnv: string | undefined = undefined;
let stripeInstance: Stripe | null = null;

function getStripe(): Stripe {
	const key = process.env.STRIPE_SECRET_KEY;
	const env = process.env.NODE_ENV;

	if (!key && env === "production") {
		throw new Error("STRIPE_SECRET_KEY is missing in production environment");
	}

	if (!stripeInstance || cachedKey !== key || cachedEnv !== env) {
		cachedKey = key;
		cachedEnv = env;
		if (!key && env !== "production") {
			console.warn("⚠️ STRIPE_SECRET_KEY is not set in environment variables");
		}
		stripeInstance = new Stripe(key || "sk_test_dummy_key_for_testing", {
			typescript: true,
		});
	}

	return stripeInstance;
}

export const stripe = new Proxy({} as Stripe, {
	get(_target, prop) {
		const instance = getStripe();
		const value = Reflect.get(instance, prop, instance);
		if (typeof value === "function") {
			return value.bind(instance);
		}
		return value;
	},
});
