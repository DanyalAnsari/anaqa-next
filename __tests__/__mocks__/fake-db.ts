import { getTableName, is, Column, type SQL, type Table } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";

export type Query = {
  op: string;
  table: string;
  values?: Record<string, unknown>;
  where?: { sql: string; params: unknown[] };
  locked?: boolean;
  /** Selected columns as "table.column". */
  fields?: Record<string, string>;
};

const dialect = new PgDialect();

/** Records queries; `rows` gives the result for an "op table" key. */
export function createFakeDb(rows: Record<string, unknown[]>) {
  const queries: Query[] = [];
  const start = (op: string, table?: Table) => {
    const query: Query = { op, table: table ? getTableName(table) : "" };
    queries.push(query);
    const chain = {
      from: (t: Table) => {
        query.table = getTableName(t);
        return chain;
      },
      set: (v: Record<string, unknown>) => {
        query.values = v;
        return chain;
      },
      values: (v: Record<string, unknown>) => {
        query.values = v;
        return chain;
      },
      where: (w: SQL) => {
        const { sql, params } = dialect.sqlToQuery(w);
        query.where = { sql, params };
        return chain;
      },
      for: () => {
        query.locked = true;
        return chain;
      },
      innerJoin: () => chain,
      orderBy: () => chain,
      limit: () => chain,
      returning: () => chain,
      then: (resolve: (value: unknown[]) => unknown) =>
        Promise.resolve(rows[`${op} ${query.table}`] ?? []).then(resolve),
    };
    return chain;
  };
  const client = {
    select: (selection: Record<string, unknown> = {}) => {
      const chain = start("select");
      queries[queries.length - 1].fields = Object.fromEntries(
        Object.entries(selection).map(([key, column]) => [
          key,
          is(column, Column)
            ? `${getTableName(column.table)}.${column.name}`
            : "",
        ]),
      );
      return chain;
    },
    update: (t: Table) => start("update", t),
    insert: (t: Table) => start("insert", t),
    delete: (t: Table) => start("delete", t),
  };
  return {
    client,
    queries,
    find: (op: string, table: string) =>
      queries.filter((q) => q.op === op && q.table === table),
    writes: () => queries.filter((q) => q.op !== "select"),
  };
}
