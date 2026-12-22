const assert = require("assert");
const fs = require("fs-extra");
const os = require("os");
const path = require("path");
const { ROCrate } = require("ro-crate");
const { Collector, generateArcpId } = require("../index");
Collector.mainPackage = require("../package.json");

const namespace = "collector-test";
const templateCrateDir = path.join("test-data", "collector_ocfl", "template");
const validateCrateDir = path.join("test-data", "rocrates", "validate");
const rocrateOpts = { alwaysAsArray: true, resolveLinks: true };

// Give a crate the properties the RO-Crate validator requires
function describe_(crate, name) {
  crate.descriptor.license = "cc-by-4.0";
  crate.root.name = name;
  crate.root.description = `${name} description`;
  crate.root.datePublished = "2025";
  crate.root.license = "cc-by-4.0";
}

const readCrate = dir => new ROCrate(fs.readJsonSync(path.join(dir, "ro-crate-metadata.json")), rocrateOpts);

// Every file under dir, relative to it, sorted
function listFiles(dir) {
  const out = [];
  (function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p); else out.push(path.relative(dir, p));
    }
  })(dir);
  return out.sort();
}

describe("Collector writing RO-Crate directories", function () {
  this.timeout(20000);
  let outputDir;

  beforeEach(function () {
    outputDir = fs.mkdtempSync(path.join(os.tmpdir(), "oni-collector-test-"));
  });
  afterEach(function () {
    fs.removeSync(outputDir);
  });

  async function newCollector(opts = {}) {
    const collector = new Collector({ outputDir, namespace, templateCrateDir, dataDir: templateCrateDir, logLevel: "error", ...opts });
    await collector.connect();
    return collector;
  }

  it("connect() creates the output directory", async function () {
    const dir = path.join(outputDir, "not", "yet");
    const collector = new Collector({ outputDir: dir, namespace, logLevel: "error" });
    await collector.connect();
    assert.ok(fs.statSync(dir).isDirectory());
  });

  it("mintArcpId changes references to the root dataset as well as its @id", async function () {
    const collector = await newCollector();
    const obj = collector.newObject(collector.templateCrateDir);
    const oldId = obj.crate.rootId;
    obj.crate.addEntity({ "@id": "#member", "@type": "RepositoryObject", "pcdm:memberOf": { "@id": oldId } });
    obj.mintArcpId(["corpus", "root"]);
    const newId = generateArcpId(namespace, ["corpus", "root"]);
    assert.equal(obj.crate.rootId, newId);
    assert.equal(obj.rootDataset["@id"], newId);
    assert.equal(obj.crate.getEntity("#member")["pcdm:memberOf"][0]["@id"], newId);
  });

  it("writes a crate whose root @id wasn't minted (eg a DOI) under that @id, with its provenance", async function () {
    const collector = await newCollector();
    const obj = collector.newObject(collector.templateCrateDir);
    obj.crate.rootId = "https://doi.org/10.5281/zenodo.1";
    describe_(obj.crate, "A crate with a DOI");
    collector.prov.addInput({ "@id": "https://example.org/source", "@type": "CreativeWork", name: "Source data" });
    const written = await obj.writeCrate(true);
    assert.equal(written, path.join(outputDir, "https_doi.org_10.5281_zenodo.1"));
    const crate = readCrate(written);
    assert.equal(crate.rootId, "https://doi.org/10.5281/zenodo.1");
    const action = crate.getEntity("#provenance");
    assert.deepEqual(action.result.map(r => r["@id"]), ["ro-crate-metadata.json"]);
    assert.deepEqual(action.object.map(o => o["@id"]), ["https://example.org/source"]);
    assert.ok(action.endTime[0] && action.startTime[0]);
    assert.equal(crate.getEntity("https://example.org/source").name[0], "Source data");
    assert.equal(crate.getEntity(action.instrument[0]["@id"])["@type"][0], "SoftwareSourceCode");
  });

  it("writes a single object as a plain RO-Crate directory named after its @id, with no OCFL structure", async function () {
    const collector = await newCollector();
    const obj = collector.newObject(collector.templateCrateDir);
    obj.mintArcpId(["corpus", "root"]);
    describe_(obj.crate, "Farms to Freeways Example Dataset");
    const written = await obj.writeCrate(true);

    const expected = path.join(outputDir, "arcp_name_collector-test_corpus_root");
    assert.equal(written, expected);
    assert.equal(obj.outputPath, expected);
    assert.deepEqual(fs.readdirSync(outputDir), ["arcp_name_collector-test_corpus_root"]);
    assert.deepEqual(listFiles(expected), ["ro-crate-metadata.json", "ro-crate-preview.html"]);

    const crate = readCrate(expected);
    assert.equal(crate.rootId, generateArcpId(namespace, ["corpus", "root"]));
    assert.equal(crate.root.name[0], "Farms to Freeways Example Dataset");
    // The template's entities are kept, and provenance is added
    assert.ok(crate.getEntity("arcp://name,farms-to-freeways/corpus/root") || crate.root.description);
    assert.ok([...crate.entities()].some(e => e["@type"].includes("CreateAction")));
    assert.match(fs.readFileSync(path.join(expected, "ro-crate-preview.html"), "utf8"), /Farms to Freeways Example Dataset/);
  });

  it("copies the files the crate references from the data directory", async function () {
    const collector = await newCollector({ dataDir: validateCrateDir, templateCrateDir: validateCrateDir });
    const obj = collector.newObject(validateCrateDir);
    obj.mintArcpId(["corpus", "files"]);
    describe_(obj.crate, "With files");
    const written = await obj.writeCrate();

    assert.deepEqual(listFiles(written), ["another_example.txt", "csvs/some_file.csv", "ro-crate-metadata.json", "ro-crate-preview.html"]);
    assert.equal(fs.readFileSync(path.join(written, "csvs/some_file.csv"), "utf8"),
      fs.readFileSync(path.join(validateCrateDir, "csvs/some_file.csv"), "utf8"));
    const crate = readCrate(written);
    assert.equal(crate.getEntity("csvs/some_file.csv").contentSize[0], String(fs.statSync(path.join(validateCrateDir, "csvs/some_file.csv")).size));
  });

  it("copies files queued with importFile, addFile and the files argument, from anywhere", async function () {
    const src = fs.mkdtempSync(path.join(os.tmpdir(), "oni-collector-src-"));
    fs.outputFileSync(path.join(src, "made-elsewhere.csv"), "a,b\n");
    fs.outputFileSync(path.join(src, "folder", "inside.txt"), "inside");
    fs.outputFileSync(path.join(src, "extra.txt"), "extra");
    const collector = await newCollector({ dataDir: validateCrateDir, templateCrateDir: validateCrateDir });
    const obj = collector.newObject(validateCrateDir);
    obj.mintArcpId(["corpus", "imports"]);
    describe_(obj.crate, "Imports");
    obj.importFile(path.join(src, "made-elsewhere.csv"), "data/transcript.csv", { name: "A transcript" });
    obj.importFile(path.join(src, "folder"), "folder");
    await obj.addFile({ "@id": "another_example.txt" }, validateCrateDir, null, false);
    const written = await obj.writeCrate(false, [[path.join(src, "extra.txt"), "extra/extra.txt"]]);
    fs.removeSync(src);

    assert.deepEqual(listFiles(written), ["another_example.txt", "csvs/some_file.csv", "data/transcript.csv", "extra/extra.txt",
      "folder/inside.txt", "ro-crate-metadata.json", "ro-crate-preview.html"]);
    assert.equal(fs.readFileSync(path.join(written, "data/transcript.csv"), "utf8"), "a,b\n");
    assert.equal(readCrate(written).getEntity("data/transcript.csv").name[0], "A transcript");
  });

  it("writes several objects, each to its own directory with only its own files", async function () {
    // eg a collection with member objects, as corpus-tools with --multiple do
    const src = fs.mkdtempSync(path.join(os.tmpdir(), "oni-collector-src-"));
    const collector = await newCollector({ dataDir: src, templateCrateDir: src });
    const collectionId = generateArcpId(namespace, ["collection"]);
    const memberIds = [];
    for (const n of [1, 2]) {
      fs.outputFileSync(path.join(src, `item${n}`, "audio.wav"), `audio ${n}`);
      const member = collector.newObject(null, new ROCrate({}, rocrateOpts));
      member.mintArcpId(["item", `${n}`]);
      describe_(member.crate, `Item ${n}`);
      member.crate.root["@type"] = ["Dataset", "RepositoryObject"];
      member.crate.root["pcdm:memberOf"] = { "@id": collectionId };
      member.importFile(path.join(src, `item${n}`, "audio.wav"), "audio.wav", { encodingFormat: "audio/wav" });
      await member.writeCrate();
      memberIds.push(member.id);
    }
    const collection = collector.newObject(null, new ROCrate({}, rocrateOpts));
    collection.mintArcpId(["collection"]);
    describe_(collection.crate, "The collection");
    collection.crate.root["@type"] = ["Dataset", "RepositoryCollection"];
    collection.crate.root["pcdm:hasMember"] = memberIds.map(id => ({ "@id": id }));
    await collection.writeCrate();
    fs.removeSync(src);

    assert.deepEqual(fs.readdirSync(outputDir).sort(), [
      "arcp_name_collector-test_collection",
      "arcp_name_collector-test_item_1",
      "arcp_name_collector-test_item_2",
    ]);
    for (const n of [1, 2]) {
      const dir = path.join(outputDir, `arcp_name_collector-test_item_${n}`);
      assert.deepEqual(listFiles(dir), ["audio.wav", "ro-crate-metadata.json", "ro-crate-preview.html"]);
      assert.equal(fs.readFileSync(path.join(dir, "audio.wav"), "utf8"), `audio ${n}`);
      const crate = readCrate(dir);
      assert.equal(crate.rootId, generateArcpId(namespace, ["item", `${n}`]));
      assert.equal(crate.root["pcdm:memberOf"][0]["@id"], collectionId);
    }
    const collectionDir = path.join(outputDir, "arcp_name_collector-test_collection");
    assert.deepEqual(listFiles(collectionDir), ["ro-crate-metadata.json", "ro-crate-preview.html"]);
    assert.deepEqual(readCrate(collectionDir).root["pcdm:hasMember"].map(m => m["@id"]), memberIds);
  });

  it("replaces an object's directory when it is written again, so files dropped from the crate don't linger", async function () {
    const src = fs.mkdtempSync(path.join(os.tmpdir(), "oni-collector-src-"));
    fs.outputFileSync(path.join(src, "old.txt"), "old");
    fs.outputFileSync(path.join(src, "new.txt"), "new");
    const collector = await newCollector({ dataDir: src, templateCrateDir: src });
    const write = async (name, file) => {
      const obj = collector.newObject(null, new ROCrate({}, rocrateOpts));
      obj.mintArcpId(["corpus", "root"]);
      describe_(obj.crate, name);
      obj.importFile(path.join(src, file), file, {});
      return obj.writeCrate();
    };
    await write("Version 1", "old.txt");
    const written = await write("Version 2", "new.txt");
    fs.removeSync(src);

    assert.deepEqual(listFiles(written), ["new.txt", "ro-crate-metadata.json", "ro-crate-preview.html"]);
    assert.equal(readCrate(written).root.name[0], "Version 2");
    assert.deepEqual(fs.readdirSync(outputDir), [path.basename(written)]);
  });

  it("throws, and writes nothing, if the crate is not valid", async function () {
    const collector = await newCollector();
    const obj = collector.newObject(null, new ROCrate({}, rocrateOpts));
    obj.mintArcpId(["corpus", "invalid"]);
    obj.crate.root.description = "No name, date or licence";
    await assert.rejects(() => obj.writeCrate(), /Problem while writing crate/);
    assert.deepEqual(fs.readdirSync(outputDir), []);
  });

  it("refuses a file target outside the crate directory", async function () {
    const collector = await newCollector();
    const obj = collector.newObject(null, new ROCrate({}, rocrateOpts));
    obj.mintArcpId(["corpus", "escape"]);
    describe_(obj.crate, "Escape");
    await assert.rejects(() => obj.writeCrate(true, [[path.join(validateCrateDir, "another_example.txt"), "../escaped.txt"]]),
      /outside the crate directory/);
    assert.deepEqual(fs.readdirSync(outputDir), [], "nothing written, and no half-built directory left behind");
  });

  it("refuses to write two different @ids to the same directory", async function () {
    const collector = await newCollector();
    collector.outputPathFor("arcp://name,a/b");
    assert.equal(collector.outputPathFor("arcp://name,a/b"), path.join(outputDir, "arcp_name_a_b"));
    assert.throws(() => collector.outputPathFor("arcp://name,a:b"), /would both be written to the directory 'arcp_name_a_b'/);
  });

  it("keeps addToRepo() as an alias of writeCrate() for existing corpus-tools", async function () {
    const collector = await newCollector();
    const obj = collector.newObject(null, new ROCrate({}, rocrateOpts));
    obj.mintArcpId(["corpus", "legacy"]);
    describe_(obj.crate, "Legacy");
    const written = await obj.addToRepo();
    assert.equal(readCrate(written).root.name[0], "Legacy");
  });

  it("takes the output directory from -o, or the deprecated -r, and still accepts -n and -z", function () {
    const argv = process.argv;
    try {
      process.argv = ["node", "script.js", "-o", "out-dir", "-n", "repo", "-z", "scratch", "-s", "ns"];
      assert.equal(new Collector().outputDir, "out-dir");
      process.argv = ["node", "script.js", "-r", "old-repo-dir"];
      assert.equal(new Collector().outputDir, "old-repo-dir");
    } finally {
      process.argv = argv;
    }
  });

  it("accepts a plain JSON-LD crate, or a crate made with another copy of the ro-crate library", async function () {
    const collector = await newCollector();
    const json = {
      "@context": "https://w3id.org/ro/crate/1.1/context",
      "@graph": [
        { "@id": "ro-crate-metadata.json", "@type": "CreativeWork", conformsTo: { "@id": "https://w3id.org/ro/crate/1.1" }, about: { "@id": "./" } },
        { "@id": "./", "@type": "Dataset", name: "From JSON", description: "d", datePublished: "2025", license: "cc-by-4.0" },
      ],
    };
    // An object that is not an instance of this library's ROCrate, like one from a corpus-tool's own copy of ro-crate
    const foreignCrate = { toJSON: () => JSON.parse(JSON.stringify(json)), rootDataset: {} };
    for (const [input, id] of [[json, "plain"], [foreignCrate, "foreign"]]) {
      const obj = collector.newObject(null, input);
      assert.ok(obj.crate instanceof ROCrate);
      obj.mintArcpId(["corpus", id]);
      const written = await obj.writeCrate(true);
      assert.equal(readCrate(written).root.name[0], "From JSON");
    }
  });

  it("can use a pre-populated ROCrate instance passed to newObject", async function () {
    const collector = await newCollector();
    const crate = new ROCrate(fs.readJsonSync(path.join(templateCrateDir, "ro-crate-metadata.json")), rocrateOpts);
    const obj = collector.newObject(collector.templateCrateDir, crate);
    assert.strictEqual(obj.crate, crate);
    obj.mintArcpId(["corpus", "prepopulated"]);
    describe_(crate, "Pre-populated");
    const written = await obj.writeCrate(true); // the template's files don't exist locally
    const saved = readCrate(written);
    assert.equal(saved.root.name[0], "Pre-populated");
    assert.ok([...saved.entities()].length > 600, "entities from the template crate are kept");
  });
});
