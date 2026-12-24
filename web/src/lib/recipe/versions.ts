import type { Recipe, TimesSummary, Variant, VariantOption } from '$lib/types/recipe';

/**
 * A variant is either a small swap (vanilla extract or pods) or a choice between whole versions of
 * the recipe, each with its own ingredient list or method. Versions get a menu at the top.
 */
export const isVersion = (variant: Variant): boolean =>
	variant.options.some((option) => option.ingredientGroups?.length || option.method?.length);

/** The option chosen, or else the default one, as the core picks it. */
export const optionOf = (
	variant: Variant,
	chosen: Record<string, string>
): VariantOption | undefined =>
	variant.options.find((option) => option.key === chosen[variant.key]) ??
	variant.options.find((option) => option.default) ??
	variant.options[0];

/**
 * The recipe as written for the chosen version: its own list, method, times and tips, with the
 * version choice itself taken out. Smaller variants stay, since the core swaps those by key.
 */
export function chosenVersion(recipe: Recipe, chosen: Record<string, string>): Recipe {
	const versions = (recipe.variants ?? []).filter(isVersion);
	if (!versions.length) return recipe;
	const out: Recipe = {
		...recipe,
		variants: (recipe.variants ?? []).filter((variant) => !isVersion(variant))
	};
	for (const variant of versions) {
		const option = optionOf(variant, chosen);
		if (option?.ingredientGroups?.length) out.ingredientGroups = option.ingredientGroups;
		if (option?.method?.length) out.steps = option.method;
		if (option?.times) out.times = option.times;
		if (option?.tips) out.tips = option.tips;
	}
	return out;
}

export function timesSummary(times: Recipe['times']): TimesSummary {
	const given = [times?.prep, times?.cook, times?.rest].filter((n) => typeof n === 'number');
	return { ...times, total: given.length ? given.reduce((sum, n) => sum + n, 0) : undefined };
}
