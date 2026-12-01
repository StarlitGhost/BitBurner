/** @param {NS} ns */
export async function main(ns: NS) {
  const target = ns.args[0] as string ?? "n00dles";
  await ns.weaken(target);
}