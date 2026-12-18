import type { ImpactStore } from "./ports";
import type { ImpactRecord } from "./types";

/** Non-persistent store: tests, the browser demo, and local development. */
export class MemoryImpactStore implements ImpactStore {
  protected records = new Map<string, ImpactRecord>();
  protected pledges = new Map<string, string>();

  async getByPayment(platform: string, paymentId: string) {
    return [...this.records.values()].find((r) => r.platform === platform && r.paymentId === paymentId) ?? null;
  }
  async getById(id: string) {
    return this.records.get(id) ?? null;
  }
  async put(record: ImpactRecord) {
    this.records.set(record.id, record);
  }
  async list(filter: { platform?: string; expertId?: string } = {}) {
    return [...this.records.values()]
      .filter((r) => (!filter.platform || r.platform === filter.platform) && (!filter.expertId || r.expertId === filter.expertId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  async getPledge(platform: string, expertId: string) {
    return this.pledges.get(`${platform}:${expertId}`) ?? null;
  }
  async setPledge(platform: string, expertId: string, ngoId: string) {
    this.pledges.set(`${platform}:${expertId}`, ngoId);
  }
}
