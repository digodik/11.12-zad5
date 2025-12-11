import * as ts from "typescript";
import * as path from "path";

const filePath = path.join(__dirname, "importsSample.ts");
const program = ts.createProgram([filePath], {});
const sourceFile = program.getSourceFile(filePath);

if (!sourceFile) throw new Error("Не удалось загрузить importsSample.ts");

const bannedModules = ['lodash', 'fs-extra'];

const externalImports: string[] = [];
const localImports: string[] = [];

ts.forEachChild(sourceFile, node => {
    if (ts.isImportDeclaration(node)) {
        const moduleName = (node.moduleSpecifier as ts.StringLiteral).text;
        let namedImports: string[] = [];

        if (node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
            namedImports = node.importClause.namedBindings.elements.map(e => e.name.text);
        } else if (node.importClause?.name) {
            namedImports = [node.importClause.name.text];
        }

        // Проверка banned
        if (bannedModules.includes(moduleName)) {
            console.log(`[WARN] Використовується заборонений модуль "${moduleName}"`);
        }

        if (moduleName.startsWith('.') || moduleName.startsWith('..')) {
            localImports.push(`${moduleName}: ${namedImports.join(', ')}`);
        } else {
            externalImports.push(`${moduleName}: ${namedImports.join(', ')}`);
        }
    }
});

console.log("Зовнішні імпорти:");
externalImports.forEach(imp => console.log("  " + imp));

console.log("\nЛокальні імпорти:");
localImports.forEach(imp => console.log("  " + imp));
