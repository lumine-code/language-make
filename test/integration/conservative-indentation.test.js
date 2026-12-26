const { describe, beforeEach, afterEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("make conservative indentation", () => {
  let editor;
  beforeEach(async () => {
    await lumine.packages.activatePackage("language-make");
    editor = await lumine.workspace.open("Makefile");
    editor.update({ autoIndent: true, tabLength: 2, softTabs: false });
  });
  afterEach(() => editor.destroy());
  async function newline(source) {
    editor.setText(source);
    await editor.whenGrammarSettled();
    editor.setCursorBufferPosition([0, Infinity]);
    await editor.insertNewline();
    return editor.lineTextForBufferRow(1);
  }
  it("does not guess indentation from an unfinished construct", async () => {
    assert.equal(await newline("target:"), "");
  });
  it("inherits manual indentation when continuing a line", async () => {
    assert.equal(await newline("\techo value"), "\t");
  });
  it("ignores structural-looking punctuation in comments", async () => {
    assert.equal(await newline("# ifdef ( {"), "");
  });
});
