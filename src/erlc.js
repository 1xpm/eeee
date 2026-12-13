import { ErlcClient } from "erlc-api";
let instance;
export function getApi() {
  if (!process.env.ERLC_SERVER_KEY) return null;
  return instance ??= new ErlcClient({ serverKey: process.env.ERLC_SERVER_KEY });
}
export const arr = x => Array.isArray(x) ? x : Array.isArray(x?.data) ? x.data : [];
export const field = (x,...keys) => {
  for (const k of keys) if (x?.[k] != null && x[k] !== "") return String(x[k]);
  return "—";
};
export async function snapshot() {
  const api=getApi();
  if (!api) throw new Error("ERLC_SERVER_KEY is not configured.");
  return api.server.get({include:["players","queue","staff","vehicles","joinLogs","killLogs"]});
}
