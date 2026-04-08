import {
  readFile,
  writeFile,
  appendFile,
  unlink,
  readdir,
  stat,
} from "fs/promises";
import { join, resolve } from "path";

async function readFileOp({ path }) {
  try {
    const absPath = resolve(path);
    const content = await readFile(absPath, "utf-8");
    return { success: true, result: content };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function writeFileOp({ path, content }) {
  try {
    const absPath = resolve(path);
    await writeFile(absPath, content, "utf-8");
    return { success: true, result: `Written to ${absPath}` };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function appendFileOp({ path, content }) {
  try {
    const absPath = resolve(path);
    await appendFile(absPath, content, "utf-8");
    return { success: true, result: `Appended to ${absPath}` };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function deleteFileOp({ path }) {
  try {
    const absPath = resolve(path);
    await unlink(absPath);
    return { success: true, result: `Deleted ${absPath}` };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function listDirOp({ path }) {
  try {
    const absPath = resolve(path);
    const entries = await readdir(absPath);
    const detailed = await Promise.all(
      entries.map(async (name) => {
        const full = join(absPath, name);
        const info = await stat(full);
        return `${info.isDirectory() ? "[dir] " : "[file]"} ${name}`;
      }),
    );

    return { success: true, result: detailed.join("\n") };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function runFileTool({ operation, ...args }) {
  const ops = {
    read: readFileOp,
    write: writeFileOp,
    append: appendFileOp,
    delete: deleteFileOp,
    list: listDirOp,
  };

  const fn = ops[operation];
  if (!fn) {
    return { success: false, error: `Unknown file operation: "${operation}"` };
  }

  return fn(args);
}

export const fileToolDefinition = {
  name: "file_operations",
  description:
    "Read, write, append, delete files, or list directory contents on the local machine.",
  parameters: {
    type: "object",
    properties: {
      operation: {
        type: "string",
        enum: ["read", "write", "append", "delete", "list"],
        description: "The file operation to perform.",
      },
      path: {
        type: "string",
        description: "Absolute or relative path to the file or directory.",
      },
      content: {
        type: "string",
        description:
          "Content to write or append. Required for write and append operations.",
      },
    },
    required: ["operation", "path"],
  },
};
