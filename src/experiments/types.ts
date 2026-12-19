export type Field =
  [string, number, number, number] | [string, string[], number];
export type Cell = string | number;
export type Rows = Cell[][];
export type Experiment = {
  title: string;
  description: string;
  fields: Field[];
  columns: string[];
  predict: string;
  simulate: (...values: number[]) => [Rows, number];
};
export type Registry = Record<number, Experiment>;
export function lab(
  title: string,
  description: string,
  fields: Field[],
  columns: string,
  predict: string,
  simulate: Experiment["simulate"],
): Experiment {
  return {
    title,
    description,
    fields,
    columns: columns.split("|"),
    predict,
    simulate,
  };
}
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
