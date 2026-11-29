import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";
import { kazakhProducts, kazakhRecipes } from "../src/data/kazakh.ts";
import { localeFromPath, localPath, neutralPath, ui } from "../src/lib/locale.ts";

// Inspect data literals without loading browser-only image modules or evaluating source code.
async function readData(name) {
  const source = ts.createSourceFile(`${name}.ts`, await readFile(`src/data/${name}.ts`, "utf8"),
    ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const imports = new Map(source.statements.filter(ts.isImportDeclaration).map((statement) =>
    [statement.importClause?.name?.text, statement.moduleSpecifier.text]));
  function literal(node) {
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (ts.isIdentifier(node) && imports.has(node.text)) return imports.get(node.text);
    if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
    if (ts.isObjectLiteralExpression(node)) return Object.fromEntries(node.properties.map((property) => {
      assert.ok(ts.isPropertyAssignment(property), "Use literal product/recipe data for inspectable release checks");
      return [property.name.text, literal(property.initializer)];
    }));
    throw new Error(`Unsupported data expression in ${name}: ${node.getText(source)}`);
  }
  for (const statement of source.statements.filter(ts.isVariableStatement)) {
    for (const declaration of statement.declarationList.declarations) {
      if (declaration.name.getText(source) === name) return literal(declaration.initializer);
    }
  }
  throw new Error(`Missing exported ${name}`);
}

function numbers(text) {
  return (text.match(/\d+(?:[.,]\d+)?/g) ?? []).map((value) => value.replace(",", "."));
}
function nonempty(value, label) {
  assert.ok(typeof value === "string" && value.trim().length > 0, `Missing ${label}`);
}

test("shared navigation labels are complete in both languages and switching preserves the route", () => {
  assert.deepEqual(Object.keys(ui.kk).sort(), Object.keys(ui.ru).sort());
  for (const [language, labels] of Object.entries(ui)) {
    for (const [key, value] of Object.entries(labels)) nonempty(value, `${language}.${key}`);
  }
  for (const path of ["/", "/products/", "/products/manpar-300/", "/recipes/lagman/", "/business/"]) {
    const translated = localPath("kk", path);
    assert.equal(localeFromPath(translated), "kk");
    assert.equal(neutralPath(translated), path);
    assert.equal(localPath("ru", neutralPath(translated)), path);
  }
  assert.equal(localeFromPath("/kkk/"), "ru");
});

test("every product has its own stable route and complete Kazakh details without fallback copy", async () => {
  const products = await readData("products");
  assert.equal(new Set(products.map((product) => product.id)).size, products.length);
  assert.equal(new Set(products.map((product) => product.slug)).size, products.length);
  assert.deepEqual(new Set(Object.keys(kazakhProducts)), new Set(products.map((product) => product.slug)));
  for (const product of products) {
    assert.match(product.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(["Жайма", "Лапша", "Макароны", "Мука"].includes(product.category), `Unknown category: ${product.slug}`);
    const translated = kazakhProducts[product.slug];
    for (const language of [product, translated]) {
      for (const key of ["name", "description", "fullDescription"]) nonempty(language[key], `${product.slug}.${key}`);
      for (const key of ["servings", "cookTime", "storage", "composition"]) nonempty(language.specs[key], `${product.slug}.specs.${key}`);
    }
    assert.notEqual(translated.fullDescription, product.fullDescription, `Untranslated product ${product.slug}`);
    assert.deepEqual(numbers(translated.specs.servings), numbers(product.specs.servings), `Portions changed in translation: ${product.slug}`);
    assert.ok(product.image.startsWith("@/assets/optimized/"), `Unoptimized product source: ${product.slug}`);
  }
});

test("recipes retain ingredient quantities, cooking steps and timings across languages", async () => {
  const recipes = await readData("recipes");
  assert.equal(new Set(recipes.map((recipe) => recipe.slug)).size, recipes.length);
  assert.deepEqual(new Set(Object.keys(kazakhRecipes)), new Set(recipes.map((recipe) => recipe.slug)));
  for (const recipe of recipes) {
    const translated = kazakhRecipes[recipe.slug];
    for (const language of [recipe, translated]) {
      for (const key of ["name", "cookTime", "difficulty", "servings", "timingNote"]) nonempty(language[key], `${recipe.slug}.${key}`);
      for (const key of ["ingredients", "steps", "fullSteps"]) {
        assert.ok(language[key].length >= 3, `Incomplete ${key}: ${recipe.slug}`);
        language[key].forEach((value, index) => nonempty(value, `${recipe.slug}.${key}[${index}]`));
      }
    }
    for (const key of ["ingredients", "steps", "fullSteps"]) {
      assert.equal(translated[key].length, recipe[key].length, `Missing translated ${key}: ${recipe.slug}`);
      recipe[key].forEach((value, index) => {
        assert.deepEqual(numbers(translated[key][index]), numbers(value), `Changed quantities/timing in ${recipe.slug}.${key}[${index}]`);
      });
    }
    for (const key of ["cookTime", "servings", "timingNote"]) {
      assert.deepEqual(numbers(translated[key]), numbers(recipe[key]), `Changed ${key} in translation: ${recipe.slug}`);
    }
    assert.notEqual(translated.fullSteps[0], recipe.fullSteps[0], `Untranslated recipe ${recipe.slug}`);
    assert.ok(recipe.image.startsWith("@/assets/optimized/"));
  }
});
