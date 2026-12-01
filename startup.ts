export async function main(ns: NS) {
  ns.run("distribute.ts");
  await ns.sleep(1000);
  ns.run("cloud.ts");
}