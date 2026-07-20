const ALLOWED_KEYWORDS = new Set(["SELECT", "INSERT", "UPDATE", "DELETE", "WITH"]);
const BLOCKED_KEYWORDS = new Set([
  "CREATE",
  "ALTER",
  "DROP",
  "TRUNCATE",
  "GRANT",
  "REVOKE",
  "COPY",
  "VACUUM",
  "REINDEX",
  "CLUSTER",
]);

export type SqlStatementKind = "SELECT" | "INSERT" | "UPDATE" | "DELETE";

export class SqlStatementGuardError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "SqlStatementGuardError";
  }
}

export function assertSingleAllowedStatement(sql: string): SqlStatementKind {
  if (countStatements(sql) > 1) {
    throw new SqlStatementGuardError("Only one SQL statement is allowed per execution.");
  }

  const keyword = getLeadingKeyword(sql);

  if (!keyword || BLOCKED_KEYWORDS.has(keyword)) {
    throw new SqlStatementGuardError("Statement type is not allowed.");
  }

  if (keyword === "WITH") {
    return "SELECT";
  }

  if (!ALLOWED_KEYWORDS.has(keyword)) {
    throw new SqlStatementGuardError("Statement type is not allowed.");
  }

  return keyword as SqlStatementKind;
}

export function getLeadingKeyword(sql: string): string | null {
  let index = 0;

  while (index < sql.length) {
    index = skipWhitespace(sql, index);
    if (index >= sql.length) {
      return null;
    }

    const character = sql[index];

    if (character === "-" && sql[index + 1] === "-") {
      index = skipLineComment(sql, index);
      continue;
    }

    if (character === "/" && sql[index + 1] === "*") {
      index = skipBlockComment(sql, index);
      continue;
    }

    if (character === "'") {
      index = readSingleQuotedString(sql, index);
      continue;
    }

    if (character === '"') {
      index = readDoubleQuotedIdentifier(sql, index);
      continue;
    }

    if (character === "$") {
      index = readDollarQuotedString(sql, index);
      continue;
    }

    if (/[a-zA-Z_]/.test(character)) {
      return readIdentifier(sql, index).value.toUpperCase();
    }

    return null;
  }

  return null;
}

export function countStatements(sql: string): number {
  let index = 0;
  let statementCount = 0;
  let hasContent = false;

  while (index < sql.length) {
    index = skipWhitespace(sql, index);
    if (index >= sql.length) {
      break;
    }

    const character = sql[index];

    if (character === "-" && sql[index + 1] === "-") {
      index = skipLineComment(sql, index);
      continue;
    }

    if (character === "/" && sql[index + 1] === "*") {
      index = skipBlockComment(sql, index);
      continue;
    }

    if (character === ";") {
      if (hasContent) {
        statementCount += 1;
      }
      hasContent = false;
      index += 1;
      continue;
    }

    if (character === "'") {
      hasContent = true;
      index = readSingleQuotedString(sql, index);
      continue;
    }

    if (character === '"') {
      hasContent = true;
      index = readDoubleQuotedIdentifier(sql, index);
      continue;
    }

    if (character === "$") {
      hasContent = true;
      index = readDollarQuotedString(sql, index);
      continue;
    }

    hasContent = true;
    index += 1;
  }

  if (hasContent) {
    statementCount += 1;
  }

  return statementCount;
}

export function hasLimitClause(sql: string): boolean {
  let index = 0;

  while (index < sql.length) {
    index = skipWhitespace(sql, index);
    if (index >= sql.length) {
      return false;
    }

    const character = sql[index];

    if (character === "-" && sql[index + 1] === "-") {
      index = skipLineComment(sql, index);
      continue;
    }

    if (character === "/" && sql[index + 1] === "*") {
      index = skipBlockComment(sql, index);
      continue;
    }

    if (character === "'") {
      index = readSingleQuotedString(sql, index);
      continue;
    }

    if (character === '"') {
      index = readDoubleQuotedIdentifier(sql, index);
      continue;
    }

    if (character === "$") {
      index = readDollarQuotedString(sql, index);
      continue;
    }

    if (/[a-zA-Z_]/.test(character)) {
      const identifier = readIdentifier(sql, index);
      if (identifier.value.toUpperCase() === "LIMIT") {
        return true;
      }
      index = identifier.next;
      continue;
    }

    index += 1;
  }

  return false;
}

export function isSelectWithoutLimit(sql: string): boolean {
  const keyword = getLeadingKeyword(sql);

  if (keyword !== "SELECT" && keyword !== "WITH") {
    return false;
  }

  return !hasLimitClause(sql);
}

function skipWhitespace(sql: string, index: number): number {
  while (index < sql.length && /\s/.test(sql[index] ?? "")) {
    index += 1;
  }

  return index;
}

function readIdentifier(sql: string, index: number): { value: string; next: number } {
  const start = index;

  while (index < sql.length && /[a-zA-Z0-9_]/.test(sql[index] ?? "")) {
    index += 1;
  }

  return {
    value: sql.slice(start, index),
    next: index,
  };
}

function readSingleQuotedString(sql: string, index: number): number {
  index += 1;

  while (index < sql.length) {
    if (sql[index] === "'") {
      if (sql[index + 1] === "'") {
        index += 2;
        continue;
      }

      return index + 1;
    }

    index += 1;
  }

  return index;
}

function readDoubleQuotedIdentifier(sql: string, index: number): number {
  index += 1;

  while (index < sql.length) {
    if (sql[index] === '"') {
      if (sql[index + 1] === '"') {
        index += 2;
        continue;
      }

      return index + 1;
    }

    index += 1;
  }

  return index;
}

function readDollarQuotedString(sql: string, index: number): number {
  const match = /^\$[A-Za-z0-9_]*\$/.exec(sql.slice(index));

  if (!match) {
    return index + 1;
  }

  const tag = match[0];
  const contentStart = index + tag.length;
  const closeIndex = sql.indexOf(tag, contentStart);

  return closeIndex === -1 ? sql.length : closeIndex + tag.length;
}

function skipLineComment(sql: string, index: number): number {
  index += 2;

  while (index < sql.length && sql[index] !== "\n") {
    index += 1;
  }

  return index;
}

function skipBlockComment(sql: string, index: number): number {
  index += 2;

  while (index < sql.length) {
    if (sql[index] === "*" && sql[index + 1] === "/") {
      return index + 2;
    }

    index += 1;
  }

  return sql.length;
}
