import fs from "node:fs";
import path from "node:path";
import { MemoryImpactStore } from "../../core/memory-store";
import type { ImpactRecord } from "../../core/types";

/**
 * Single-file JSON persistence for small deployments and local development.
 * Not safe for several server instances writing at once: use a database store there.
 */
export class JsonFileImpactStore extends MemoryImpactStore {
  constructor(private readonly file: string) {
    super();
    try {
      const data = JSON.parse(fs.readFileSync(file, "utf8")) as { records?: ImpactRecord[]; pledges?: Record<string, string> };
      for (const r of data.records ?? []) this.records.set(r.id, r);
      for (const [k, v] of Object.entries(data.pledges ?? {})) this.pledges.set(k, v);
    } catch {
      /* first run: no file yet */
    }
  }

  async put(record: ImpactRecord) {
    await super.put(record);
    this.flush();
  }
  async setPledge(platform: string, expertId: string, ngoId: string) {
    await super.setPledge(platform, expertId, ngoId);
    this.flush();
  }

  private flush() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ records: [...this.records.values()], pledges: Object.fromEntries(this.pledges) }, null, 2));
    fs.renameSync(tmp, this.file);
  }
}
