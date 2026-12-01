import { PortEnum } from "toolbox.ts"

interface LabelledRatioProps {
  ns: NS;
  label: string;
  numeratorFunc: (target: string) => number;
  denominatorFunc: (target: string) => number;
}
export function LabelledRatio({ns, label, numeratorFunc, denominatorFunc}: LabelledRatioProps) {
  const [target, setTarget] = React.useState(
    ns.port.peek(PortEnum.BestTarget) == "NULL PORT DATA" ? "n00dles" : ns.port.peek(PortEnum.BestTarget)
  );
  const [numerator, setNumerator] = React.useState(numeratorFunc(target));
  const [denominator, setDenominator] = React.useState(denominatorFunc(target));

  React.useEffect(() => {
    const interval = setInterval(() => {
      var newTarget = ns.port.peek(PortEnum.BestTarget) == "NULL PORT DATA" ? "n00dles" : ns.port.peek(PortEnum.BestTarget);
      setTarget(() => newTarget);
      setNumerator(() => numeratorFunc(newTarget));
      setDenominator(() => denominatorFunc(newTarget));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return <div>{label}: {ns.format.number(numerator)} / {ns.format.number(denominator)}</div>;
}