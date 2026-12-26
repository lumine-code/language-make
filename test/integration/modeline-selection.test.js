const { describe, beforeEach, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

describe("MAKE modeline selection", () => {
  let grammar;

  beforeEach(async () => {
    const pkg = await lumine.packages.activatePackage("language-make");
    assert.equal(fs.realpathSync(pkg.path), path.resolve(__dirname, "../.."));
    grammar = lumine.grammars.grammarForScopeName("source.makefile");
  });

  it("selects extensionless files from Vim filetype, ft, and syntax modelines", () => {
    for (const key of ["filetype", "ft", "syntax"]) {
      const text = "// vim: set tabstop=4 set " + key + "=make:";
      assert.equal(lumine.grammars.selectGrammar("modeline", text).scopeName, "source.makefile");
    }
  });

  it("preserves token order and modelines on a later supplied prefix line", () => {
    assert.equal(grammar.firstLineRegex.test("vim: ft=make"), false);
    assert.equal(grammar.firstLineRegex.test("ft=make // vim: set tabstop=4"), false);
    assert.equal(grammar.firstLineRegex.test("preceding line\n// vim: set ft=make:"), true);
  });

  it("requires a complete Make modeline alias", () => {
    for (const key of ["filetype", "ft", "syntax"])
      for (const name of ["makeup", "make-extra", "makefile"])
        assert.notEqual(
          lumine.grammars.selectGrammar("modeline", "# vim: set " + key + "=" + name + ":")
            .scopeName,
          "source.makefile",
          name,
        );
  });

  it("accepts a complete alias followed by LF or CRLF without a colon", () => {
    for (const ending of ["\n", "\r\n"])
      for (const key of ["filetype", "ft", "syntax"]) {
        const prefix = "# vim: set " + key + "=";
        assert.equal(
          lumine.grammars.selectGrammar("modeline", prefix + "make" + ending + ending + "all:")
            .scopeName,
          "source.makefile",
          key + JSON.stringify(ending),
        );
        assert.notEqual(
          lumine.grammars.selectGrammar("modeline", prefix + "makeup" + ending).scopeName,
          "source.makefile",
        );
      }
  });

  it("keeps failed modelines from revisiting Vim and set tokens", () => {
    assert.ok(grammar.firstLineRegex.source.includes("(?:(?!vim\\b).)*vim\\b"));
    assert.ok(grammar.firstLineRegex.source.includes("(?:(?!\\bset\\b).)*\\bset\\b"));
    for (const text of ["vim " + " set ".repeat(16000) + "x", "vim ".repeat(16000) + "x"]) {
      assert.equal(grammar.firstLineRegex.test(text), false);
      assert.notEqual(lumine.grammars.selectGrammar("modeline", text).scopeName, "source.makefile");
    }
  });
});
