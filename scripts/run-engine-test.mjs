import { register } from "node:module";

register(
  "data:text/javascript," +
    encodeURIComponent(`
      export async function resolve(specifier, context, nextResolve) {
        try {
          return await nextResolve(specifier, context);
        } catch (err) {
          if (specifier.startsWith(".") && !specifier.endsWith(".ts")) {
            return await nextResolve(specifier + ".ts", context);
          }
          throw err;
        }
      }
    `)
);

await import("../src/lib/corporate-finance/__tests__/financialDataEngine.test.ts");
