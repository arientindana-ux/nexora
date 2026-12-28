import { statusLabel } from "@/lib/status";

export default function Status({ value }: { value: string }) {
  return <span className={`status ${value}`}>{statusLabel(value)}</span>;
}
