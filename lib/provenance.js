const assert = require("assert");
const { execFileSync } = require("child_process");

/**
 * A repository URL as a web page: "git+https://github.com/org/repo.git" and "git@github.com:org/repo.git"
 * become "https://github.com/org/repo"
 */
function webUrl(repositoryUrl) {
  return repositoryUrl
    .replace(/^git\+/, "")
    .replace(/^git@([^:]+):/, "https://$1/")
    .replace(/^git:\/\//, "https://")
    .replace(/\.git$/, "");
}

/**
 * The git commit of the code in dir, and whether it has uncommitted changes, or undefined if it isn't in git
 * @returns {{commit: string, dirty: boolean} | undefined}
 */
function gitState(dir) {
  if (!dir) return undefined;
  try {
    const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return { commit: git("rev-parse", "HEAD"), dirty: git("status", "--porcelain", "--untracked-files=no") !== "" };
  } catch (e) {
    return undefined;
  }
}

/**
 * The provenance of a crate, as RO-Crate describes it: a CreateAction whose result is the crate's metadata file,
 * whose instrument is the tool (a SoftwareSourceCode) that made it, and whose object is what the tool read.
 */
class Provenance {
  /**
   * @param {object} pkg the tool's package.json
   * @param {object} [opts]
   * @param {string} [opts.dir] the tool's directory, for its git commit
   */
  constructor({ repository, name, description, version, inputs } = {}, { dir } = {}) {
    const repositoryUrl = repository?.url || repository;
    assert(repositoryUrl, 'Cannot build Provenance, please add repository.url to your package');
    assert(description, 'Cannot build Provenance, please add description to your package');
    const codeRepository = webUrl(repositoryUrl);
    const git = gitState(dir);

    this.scriptTool = {
      // The code as it was when it made the crate, if that is known
      "@id": git ? `${codeRepository}/tree/${git.commit}` : codeRepository,
      "@type": "SoftwareSourceCode",
      name,
      description,
      codeRepository,
      programmingLanguage: "ECMAScript",
      runtimePlatform: "Node.js",
    };
    const versions = [version, git && `commit ${git.commit}${git.dirty ? ", with uncommitted changes" : ""}`].filter(v => v);
    if (versions.length) this.scriptTool.version = versions.join(", ");

    this.createAction = {
      "@id": "#provenance",
      "@type": "CreateAction",
      name: `Create RO-Crate using ${name}`,
      instrument: { "@id": this.scriptTool["@id"] },
      result: { "@id": "ro-crate-metadata.json" },
      startTime: new Date().toISOString(),
    };
    this.inputs = [];
    for (const input of [].concat(inputs || [])) this.addInput(input);
  }

  /**
   * Record something the tool read to make the crate, as the CreateAction's object
   * @param {object} entity a reference ({"@id": ...}), or an entity to put in the crate
   */
  addInput(entity) {
    this.inputs.push(entity);
    this.createAction.object = this.inputs.map(e => ({ "@id": e["@id"] }));
  }

  /** The entities to put in a crate as it is written, with the CreateAction's endTime set to now */
  entities() {
    this.createAction.endTime = new Date().toISOString();
    const inputEntities = this.inputs.filter(e => Object.keys(e).length > 1);
    return [this.scriptTool, this.createAction, ...inputEntities];
  }
}

module.exports = Provenance;
module.exports.webUrl = webUrl;
