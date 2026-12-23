/* This is part of RO-Crate-language tools 

(c) The University of Queensland 2021

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

/* Test for collection.js */

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const Provenance = require("./provenance.js");
const { webUrl } = Provenance;

const repoUrl = "git+https://github.com/Language-Research-Technology/collection-prep.git";

describe("Add provenance", function () {
  it("describes the tool by its repository's web URL, with its version", function () {
    const provenance = new Provenance({ repository: repoUrl, name: "test", description: "test", version: "1.2.3" });
    assert.equal(provenance.scriptTool.name, "test");
    assert.equal(provenance.scriptTool["@id"], "https://github.com/Language-Research-Technology/collection-prep");
    assert.equal(provenance.scriptTool.codeRepository, "https://github.com/Language-Research-Technology/collection-prep");
    assert.equal(provenance.scriptTool.version, "1.2.3");
    assert.deepEqual(provenance.createAction.instrument, { "@id": provenance.scriptTool["@id"] });
    assert.deepEqual(provenance.createAction.result, { "@id": "ro-crate-metadata.json" });
  });

  it("turns git repository URLs into web URLs", function () {
    assert.equal(webUrl("git+https://github.com/org/repo.git"), "https://github.com/org/repo");
    assert.equal(webUrl("git@github.com:org/repo.git"), "https://github.com/org/repo");
    assert.equal(webUrl("https://github.com/org/repo"), "https://github.com/org/repo");
  });

  it("pins the tool to the git commit it was run from, and says if it had uncommitted changes", function () {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "prov-test-"));
    const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
    git("init", "-q");
    fs.writeFileSync(path.join(dir, "index.js"), "1");
    git("add", "index.js");
    git("-c", "user.name=t", "-c", "user.email=t@example.org", "commit", "-q", "-m", "x");
    const commit = git("rev-parse", "HEAD");
    let provenance = new Provenance({ repository: repoUrl, name: "test", description: "test", version: "1.0.0" }, { dir });
    assert.equal(provenance.scriptTool["@id"], `https://github.com/Language-Research-Technology/collection-prep/tree/${commit}`);
    assert.equal(provenance.scriptTool.version, `1.0.0, commit ${commit}`);
    fs.writeFileSync(path.join(dir, "index.js"), "2");
    provenance = new Provenance({ repository: repoUrl, name: "test", description: "test" }, { dir });
    assert.equal(provenance.scriptTool.version, `commit ${commit}, with uncommitted changes`);
    fs.rmSync(dir, { recursive: true });
  });

  it("records the inputs as the CreateAction's object, and when it started and ended", function () {
    const provenance = new Provenance({ repository: repoUrl, name: "test", description: "test", inputs: { "@id": "data.xlsx" } });
    provenance.addInput({ "@id": "https://doi.org/10.5281/zenodo.1", "@type": "Dataset", name: "Source" });
    assert.deepEqual(provenance.createAction.object, [{ "@id": "data.xlsx" }, { "@id": "https://doi.org/10.5281/zenodo.1" }]);
    assert.ok(!isNaN(Date.parse(provenance.createAction.startTime)));
    const entities = provenance.entities();
    assert.ok(!isNaN(Date.parse(provenance.createAction.endTime)));
    assert.ok(provenance.createAction.endTime >= provenance.createAction.startTime);
    // Inputs given as references aren't added as entities; described ones are
    assert.deepEqual(entities.map(e => e["@id"]), [provenance.scriptTool["@id"], "#provenance", "https://doi.org/10.5281/zenodo.1"]);
  });
});
