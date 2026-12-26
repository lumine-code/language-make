const { describe, beforeEach, it } = require("node:test");
const assert = require("node:assert/strict");
// A make shebang and the conventional filename resolve to the same parser.

describe("Makefile grammar selection", () => {
  beforeEach(async () => {
    await lumine.packages.activatePackage("language-make");
  });

  it("prefers the Tree-sitter grammar for a make shebang", () => {
    const grammar = lumine.grammars.selectGrammar("Makefile", "#!/usr/bin/make -f\nall:\n\techo\n");

    assert.equal(grammar.scopeName, "source.makefile");
    assert.equal(grammar.constructor.name, "TreeSitterGrammar");
  });

  it("prefers the Tree-sitter grammar for an ordinary makefile", () => {
    const grammar = lumine.grammars.selectGrammar("Makefile", "all:\n\techo\n");

    assert.equal(grammar.scopeName, "source.makefile");
    assert.equal(grammar.constructor.name, "TreeSitterGrammar");
  });

  it("recognizes exact Make interpreters in extensionless executables", () => {
    for (const text of [
      "#!/usr/bin/make -f",
      "#!/usr/bin/make -f\r\n",
      "#!/usr/bin/env make -f",
      "#!/usr/bin/env -S make -f",
      "#!/usr/bin/env.exe -S make -f",
    ])
      assert.equal(
        lumine.grammars.selectGrammar("executable", text).scopeName,
        "source.makefile",
        text,
      );
  });

  it("rejects Make names in wrapper names or other interpreter arguments", () => {
    for (const text of [
      "#!/usr/bin/not-make -f",
      "#!/usr/bin/python make -f",
      "#!/usr/bin/env -S python make -f",
      "#!/usr/bin/make-wrapper -f",
      "#!/usr/bin/make -fake",
    ])
      assert.notEqual(
        lumine.grammars.selectGrammar("executable", text).scopeName,
        "source.makefile",
        text,
      );
  });
});
