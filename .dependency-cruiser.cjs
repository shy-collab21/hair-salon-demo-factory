/* eslint-env node */

module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Packages must remain acyclic.",
      from: {},
      to: {
        circular: true
      }
    },
    {
      name: "contracts-is-leaf",
      severity: "error",
      comment: "contracts cannot depend on other internal packages.",
      from: {
        path: "^packages/contracts/src"
      },
      to: {
        path: "^packages/(core|runtime-node|cli)/src"
      }
    },
    {
      name: "core-no-runtime-imports",
      severity: "error",
      comment: "core must not import runtime adapters or CLI code.",
      from: {
        path: "^packages/core/src"
      },
      to: {
        path: "^packages/(runtime-node|cli)/src"
      }
    },
    {
      name: "runtime-node-no-cli-imports",
      severity: "error",
      comment: "runtime-node must not import CLI code.",
      from: {
        path: "^packages/runtime-node/src"
      },
      to: {
        path: "^packages/cli/src"
      }
    },
    {
      name: "core-no-node-runtime",
      severity: "error",
      comment: "core must stay free of Node runtime, process, image, and CLI framework dependencies.",
      from: {
        path: "^packages/core/src"
      },
      to: {
        path: "^(node:fs|node:child_process|sharp|execa|commander|consola|playwright)"
      }
    }
  ],
  options: {
    doNotFollow: {
      path: "node_modules"
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: "tsconfig.json"
    },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "types", "node"]
    }
  }
};
