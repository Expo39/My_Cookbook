import { expect, test } from '@playwright/test';
import { ingredients, method, waitForCore, watchErrors } from './helpers';

/** Choosing a version works the same on a phone and on a computer, so both projects run these. */
export function versionTests() {
	test('the make-ahead Wellington for 10 gives the amounts for two', async ({ page }) => {
		const errors = watchErrors(page);
		await page.goto('main-courses/beef-steak/beef-wellington');
		await waitForCore(page);
		const version = page.getByRole('combobox', { name: 'Version' });
		await expect(version).toBeVisible();
		await expect(version).toHaveValue('classic');
		await expect(ingredients(page)).not.toContainText('marrow bones');

		await version.selectOption({ label: 'Make ahead, bake away' });
		const more = page.getByRole('button', { name: 'More servings' }).last();
		for (let n = 0; n < 5; n++) await more.click();
		await expect(page).toHaveURL(/serves=10&v=version:make-ahead$/);
		for (const line of [
			'2 kg chateaubriand beef fillet',
			'5 tbsp Dijon mustard',
			'1 tbsp olive oil',
			'550 g beef trimmings',
			'500 g marrow bones',
			'5 shallots',
			'750 ml red wine',
			'950 ml beef stock',
			'1.25 kg chestnut mushrooms',
			'260 g plain flour',
			'4 eggs',
			'500 ml milk',
			'3 tbsp melted butter',
			'20 slices Parma ham',
			'1 kg puff pastry',
			'6 egg yolks'
		])
			await expect(ingredients(page)).toContainText(line);

		await page.reload();
		await waitForCore(page);
		await expect(version).toHaveValue('make-ahead');
		await expect(ingredients(page)).toContainText('500 g marrow bones');
		expect(errors()).toEqual([]);
	});

	test('a link into cook mode opens a step only the chosen version has', async ({ page }) => {
		await page.goto('main-courses/beef-steak/beef-wellington?v=version:make-ahead&cook=32');
		const dialog = page.getByRole('dialog', { name: /Wellington/ });
		await expect(dialog).toContainText('Cut each Wellington into 5 thick slices');
	});

	test('the crepes are savoury or sweet, by the number of crepes', async ({ page }) => {
		await page.goto('desserts/french-classics/savoury-crepes?serves=20');
		await waitForCore(page);
		await expect(ingredients(page)).toContainText('260 g plain flour');
		await expect(ingredients(page)).not.toContainText('Nutella');

		await page.getByRole('combobox', { name: 'Version' }).selectOption('sweet');
		await expect(ingredients(page)).toContainText('Nutella');
		await page.goto('desserts/french-classics/savoury-crepes?v=version:sweet');
		await waitForCore(page);
		for (const line of [
			'130 g plain flour',
			'2 eggs',
			'250 ml milk',
			'1 tbsp sugar',
			'10 tbsp Nutella'
		])
			await expect(ingredients(page)).toContainText(line);
		const tab = page.getByRole('tab', { name: 'Method' });
		if (await tab.isVisible()) await tab.click();
		await expect(method(page).getByText('Spread with the Nutella')).toBeVisible();
	});
}
