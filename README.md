# molvis-plugin

[![CI](https://img.shields.io/github/actions/workflow/status/MolCrafts/molvis-plugin-template/test.yml?label=CI)](https://github.com/MolCrafts/molvis-plugin-template/actions/workflows/test.yml)
[![npm](https://img.shields.io/npm/v/molvis-plugin?label=npm)](https://www.npmjs.com/package/molvis-plugin)
[![License](https://img.shields.io/badge/license-BSD--3--Clause-blue)](LICENSE)

molvis-plugin is a command-line scaffolder for
[MolVis](https://github.com/MolCrafts/molvis) page plugins. It writes the
source tree of a new plugin: a manifest, a build configuration, one example
contribution for each of four extension domains, and a release workflow. The
tool is written in JavaScript for Node.js and is run through `npx`; the project
it generates is written in TypeScript against the plugin SDK
`@molcrafts/molvis-plugin`, which MolVis publishes.

This repository was once a template repository that was cloned and edited in
place. A plugin started that way carried its own copy of the host contract, of
the list of build externals and of the interface controls, and those copies
drifted from the host without any check reporting it. molvis-plugin is built so
that a new plugin owns only its own code. The contract types, the externals and
the controls come from the published SDK, the template holds one example per
extension point and no more, and the only artifact shipped from this repository
is the [`template`](template) directory that the tool fills in.

The plugin interface of MolVis is not yet stable. A project generated at this
revision targets MolVis 0.4. During development, build the sibling MolVis checkout first. Release checks install the SDK from npm.

## Installing molvis-plugin

The tool is published to npm as `molvis-plugin` and needs Node.js 20 or later.
It is not installed; `npx` fetches and runs it:

```bash
npx molvis-plugin create my-plugin
```

The same program is also available under the name `create-molvis-plugin`.

## Building from source

There is no build step. The unit tests run with the Node.js test runner, and
the tool runs directly from a checkout:

```bash
git clone https://github.com/MolCrafts/molvis-plugin-template.git
cd molvis-plugin-template
npm install
npm test
node bin/molvis-plugin.mjs create ../my-plugin
```

## Example

A plugin is created without prompts by giving its directory, identifier and
display name, and is then built with its own scripts:

```bash
npx molvis-plugin create my-plugin --id com.acme.demo --name "Acme Demo" -y
cd my-plugin
npm install
npm run build
```

The build writes `dist/plugin.js`, a single ES module. The generated entry
point, abridged here, is a `MolvisPlugin` subclass whose `activate` method
hands the host interface to one registration function per contribution:

```typescript
import { MolvisPlugin, type PluginAPI } from "@molcrafts/molvis-plugin";
import { registerScaleX } from "./modifiers/scale-x/register";

class Plugin extends MolvisPlugin {
  readonly id = "com.acme.demo";
  readonly name = "Acme Demo";
  readonly version = "0.1.0";

  activate(api: PluginAPI): void {
    registerScaleX(api);
  }
}

export default new Plugin();
```

Each registration function calls one domain of the interface. The modifier
example registers its factory:

```typescript
export function registerScaleX(api: PluginAPI): void {
  api.modifiers.register(SCALE_X_KIND, "Modification", () => new ScaleXModifier());
}
```

The modifier declares its parameters in a `schema`; the host saves them in
project files, accepts them over RPC and draws the property form from it.

## Capabilities

- Command line
  - `create [dir]`: prompts for the project directory, the plugin identifier
    and the display name
  - Options: `--id`, `--name`, `--version`, and `-y` for a run without prompts
  - Defaults derived from the directory name: a package slug, a reverse-DNS
    identifier under `com.example`, a title-cased display name
  - Refusal to write into a directory that is not empty
- Generated project
  - `molvis.plugin.json`: identifier, name, version, the supported MolVis
    range and the entry `dist/plugin.js`
  - `rsbuild.config.ts`: an Rsbuild configuration that emits one ES module and
    takes its externals from `@molcrafts/molvis-plugin/externals`
  - `src/index.tsx`: the `MolvisPlugin` subclass that activates the
    contributions
  - `tsconfig.json`, `.gitignore` and a `README.md`
  - `.github/workflows/release.yml`: on a `v*` tag, builds the plugin and
    uploads flat assets to a GitHub Release, the layout MolVis installs from
- Example contributions
  - Modifier `scale-x`: a pipeline modifier with a property panel, whose
    parameter is declared in a schema, so project files, RPC and the
    property form all use it
  - Analysis `atom-count`
  - Command `hello`
  - Settings section `about`
  - Notes on interaction modes and scene overlays, in `src/modes/README.md`
    and `src/overlays/README.md`
- Dependencies of the generated project
  - The published range `^0.4.0` of `@molcrafts/molvis-plugin`,
    `@molcrafts/molvis`, `@molcrafts/molvis-core` and `@molcrafts/molvis-stage`
    (each 0.x minor release of MolVis is its own plugin interface)
  - Controls from `@fluentui/react-components`, which the host provides
  - `file:` paths into a MolVis checkout when one is found at `../molvis`
    beside the new project

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md): the parts of the tool, the substitution
  rules and what the continuous integration gates
- [Page plugins](https://docs.molcrafts.org/molvis/development/plugins/) in
  the MolVis manual: the contribution domains, the manifest, the build rules
  and how a plugin is installed
- [Issue tracker](https://github.com/MolCrafts/molvis-plugin-template/issues)

## Directory organization

- [`bin`](bin): The command-line entry: argument parsing, help and dispatch
- [`lib`](lib): The substitution rules (`scaffold.mjs`) and the interactive
  prompts around them (`create.mjs`)
- [`template`](template): The project that is written out
- [`tests`](tests): Unit tests of the substitution rules

Paths that start with a dot are stored in the template with an underscore
prefix (`_gitignore`, `_github`) and renamed when the project is written,
because npm alters dot-prefixed paths in a published package and drops
`.gitignore` outright.

## Contributing

Changes are submitted as pull requests against the `dev` branch. The `test`
workflow runs the unit tests and then scaffolds a project and runs that
project's type check and build against the development SDK.
The local hook uses a sibling MolVis checkout when present. The release
workflow verifies installation from npm before packing the CLI.

## License

molvis-plugin is distributed under the [BSD 3-Clause License](LICENSE).
