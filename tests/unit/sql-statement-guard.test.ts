import { describe, expect, it } from "vitest";

import {
  DbExecuteQueryCommandResultSchema,
  DbExecuteQueryResultSchema,
  DbExecuteQueryRowsResultSchema,
} from "../../src/shared/contracts/app";
import {
  assertSingleAllowedStatement,
  countStatements,
  getLeadingKeyword,
  hasLimitClause,
  isSelectWithoutLimit,
} from "../../src/shared/sql/sql-statement-guard";

describe("sql statement guard", () => {
  it("classifies WITH statements as SELECT", () => {
    expect(
      assertSingleAllowedStatement(
        "with active_users as (select id from users) select * from active_users;",
      ),
    ).toBe("SELECT");
  });

  it("allows DML statements", () => {
    expect(assertSingleAllowedStatement('insert into users (email) values (\'a@b.com\');')).toBe(
      "INSERT",
    );
    expect(assertSingleAllowedStatement('update users set active = true where id = 1;')).toBe(
      "UPDATE",
    );
    expect(assertSingleAllowedStatement('delete from users where id = 1;')).toBe("DELETE");
  });

  it("rejects DDL and administrative statements", () => {
    expect(() => assertSingleAllowedStatement('drop table "public"."users";')).toThrow(
      "Statement type is not allowed.",
    );
    expect(() => assertSingleAllowedStatement("vacuum;")).toThrow(
      "Statement type is not allowed.",
    );
  });

  it("rejects multi-statement batches", () => {
    expect(() => assertSingleAllowedStatement("select 1; select 2;")).toThrow(
      "Only one SQL statement is allowed per execution.",
    );
  });

  it("ignores semicolons inside string literals", () => {
    expect(
      assertSingleAllowedStatement("select 'a;b' as value from users where note = 'x;y';"),
    ).toBe("SELECT");
    expect(countStatements("select 'a;b' as value;")).toBe(1);
  });

  it("ignores semicolons inside dollar-quoted strings", () => {
    expect(assertSingleAllowedStatement("select $$a;b$$ as value;")).toBe("SELECT");
    expect(countStatements("select $$a;b$$ as value;")).toBe(1);
  });

  it("detects LIMIT clauses outside literals", () => {
    expect(hasLimitClause('select * from users limit 10;')).toBe(true);
    expect(hasLimitClause("select 'limit 10' as note from users;")).toBe(false);
    expect(isSelectWithoutLimit("select * from users;")).toBe(true);
    expect(isSelectWithoutLimit("select * from users limit 10;")).toBe(false);
  });

  it("reads the first significant keyword after comments", () => {
    expect(getLeadingKeyword("-- setup\nselect 1;")).toBe("SELECT");
    expect(getLeadingKeyword("/* block */ with cte as (select 1) select * from cte;")).toBe("WITH");
  });
});

describe("DbExecuteQueryResultSchema", () => {
  it("accepts row results", () => {
    expect(
      DbExecuteQueryRowsResultSchema.parse({
        kind: "rows",
        columns: ["id", "email"],
        rows: [{ id: 1, email: "a@b.com" }],
        sql: "select id, email from users;",
        rowCount: 1,
        truncated: false,
      }),
    ).toMatchObject({ kind: "rows", rowCount: 1 });
  });

  it("accepts command results", () => {
    expect(
      DbExecuteQueryCommandResultSchema.parse({
        kind: "command",
        sql: "insert into users (email) values ('new@example.com');",
        rowCount: 1,
        commandTag: "INSERT 0 1",
      }),
    ).toMatchObject({ kind: "command", commandTag: "INSERT 0 1" });
  });

  it("parses the discriminated union", () => {
    expect(
      DbExecuteQueryResultSchema.parse({
        kind: "rows",
        columns: [],
        rows: [],
        sql: "select 1;",
        rowCount: 0,
        truncated: false,
      }).kind,
    ).toBe("rows");

    expect(
      DbExecuteQueryResultSchema.parse({
        kind: "command",
        sql: "delete from users where id = 1;",
        rowCount: 1,
        commandTag: "DELETE 1",
      }).kind,
    ).toBe("command");
  });
});
