import fs from 'node:fs';
import path from 'node:path';

/**
 * Reusable file-based test-data reader utility.
 */
export class DataProvider {
  private static readonly jsonCache = new Map<string, unknown>();

  /**
   * Reads and parses a JSON file relative to the project root.
   * Parsed results are cached in memory to avoid repeated disk reads.
   * @param filePath - Relative or absolute path to the JSON file
   */
  static readJson<T = unknown>(filePath: string): T {
    const resolvedPath = path.isAbsolute(filePath)
      ? filePath
      : path.resolve(process.cwd(), filePath);

    if (this.jsonCache.has(resolvedPath)) {
      return this.jsonCache.get(resolvedPath) as T;
    }

    const content = fs.readFileSync(resolvedPath, 'utf-8');
    const parsed = JSON.parse(content) as T;
    this.jsonCache.set(resolvedPath, parsed);
    return parsed;
  }
}
