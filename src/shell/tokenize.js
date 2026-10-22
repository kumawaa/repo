/* ============================================================
   STAGES 1 & 2 of the interpreter.

   Completely unchanged by the move to React -- it is plain data
   transformation with no UI in it at all. That is the point of
   having kept it separate: parsing has nothing to do with how the
   result gets displayed.
   ============================================================ */


/* ---- Stage 1: TOKENIZE --------------------------------------

   A character-at-a-time state machine. The state is one variable:

     quoteChar === null  ->  normal mode
     quoteChar === '"'   ->  inside double quotes
     quoteChar === "'"   ->  inside single quotes

   One variable answers both "are we quoted?" and "what closes us?",
   so the two can never disagree.
   ------------------------------------------------------------- */

export function tokenize(input) {
  const tokens = [];
  let buffer    = '';
  let quoteChar = null;

  // The is-it-empty check is what makes runs of spaces, leading spaces
  // and trailing spaces harmless -- they can't produce empty tokens.
  function flush() {
    if (buffer.length > 0) {
      tokens.push(buffer);
      buffer = '';
    }
  }

  for (const char of input) {
    if (quoteChar !== null) {
      // Inside quotes only the matching closer is special. Spaces and the
      // other quote type are ordinary content -- "it's fine" works.
      if (char === quoteChar) quoteChar = null;
      else buffer += char;
    } else {
      if (char === '"' || char === "'") quoteChar = char;
      else if (/\s/.test(char)) flush();
      else buffer += char;
    }
  }

  // Validate before finalising: if we're throwing, the half-built token
  // is garbage anyway.
  if (quoteChar !== null) {
    throw new Error(`unterminated ${quoteChar} quote`);
  }

  flush();   // the last token is still sitting in the buffer
  return tokens;
}


/* ---- Stage 2: PARSE ----------------------------------------- */

export function parseCommand(input) {
  const tokens = tokenize(input);
  if (tokens.length === 0) return null;   // blank line: not an error

  return {
    name: tokens[0].toLowerCase(),
    args: tokens.slice(1),
  };
}
