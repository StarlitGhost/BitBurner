export async function main(ns: NS) {
  const endPoint = ns.args[0] as string ?? "n00dles";

  ns.disableLog("scan");
  ns.clearLog();
  ns.ui.openTail();

  var path = new Array<string>(endPoint);
  var node = endPoint;
  while (node !== "home") {
    const parent = ns.scan(node)[0];
    if (parent === "home") {
      const stringPath = "connect " + path.reverse().join("; connect ");
      await navigator.clipboard.writeText(stringPath);
      ns.print(stringPath);
      break;
    } else {
      node = parent;
      path.push(node);
    }
  }
}