import Types "../types/euler";
import Text "mo:core/Text";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Char "mo:core/Char";

module {

  // ---------------------------------------------------------------------------
  // Token type
  // ---------------------------------------------------------------------------
  type Token = {
    #num : Float;
    #var_x;
    #var_y;
    #plus;
    #minus;
    #star;
    #slash;
    #caret;
    #lparen;
    #rparen;
  };

  // ParseResult carries value + remaining token array + position
  type PR = { #ok : Float; #err : Text };

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  func isDigit(c : Char) : Bool { c >= '0' and c <= '9' };

  func charToFloat(c : Char) : Float {
    let cN = c.toNat32().toNat();
    let zeroN = '0'.toNat32().toNat();
    // Safe: only called after isDigit check guarantees c >= '0'
    let digit = if (cN >= zeroN) cN - zeroN else 0;
    digit.toFloat()
  };

  func parseFloatStr(s : Text) : ?Float {
    let chars = s.toArray();
    if (chars.size() == 0) return null;
    var dotPos : ?Nat = null;
    var i = 0;
    while (i < chars.size()) {
      let c = chars[i];
      if (c == '.') {
        switch (dotPos) {
          case (?_) { return null }; // two dots
          case null  { dotPos := ?i };
        };
      } else if (not isDigit(c)) {
        return null;
      };
      i += 1;
    };
    var intVal : Float = 0.0;
    var fracVal : Float = 0.0;
    var place : Float = 0.1;
    let split = switch (dotPos) { case (?p) p; case null chars.size() };
    var j = 0;
    while (j < split) {
      intVal := intVal * 10.0 + charToFloat(chars[j]);
      j += 1;
    };
    var k = split + 1;
    while (k < chars.size()) {
      fracVal := fracVal + charToFloat(chars[k]) * place;
      place := place * 0.1;
      k += 1;
    };
    ?(intVal + fracVal)
  };

  // ---------------------------------------------------------------------------
  // Tokenizer
  // ---------------------------------------------------------------------------
  public func tokenize(expr : Text) : {#ok : [Token]; #err : Text} {
    let chars = expr.toArray();
    let tokens = List.empty<Token>();
    var i = 0;
    label tokenLoop while (i < chars.size()) {
      let c = chars[i];
      if (c == ' ' or c == '\t' or c == '\n') {
        i += 1;
      } else if (c == '+') { tokens.add(#plus);   i += 1;
      } else if (c == '-') { tokens.add(#minus);  i += 1;
      } else if (c == '*') { tokens.add(#star);   i += 1;
      } else if (c == '/') { tokens.add(#slash);  i += 1;
      } else if (c == '^') { tokens.add(#caret);  i += 1;
      } else if (c == '(') { tokens.add(#lparen); i += 1;
      } else if (c == ')') { tokens.add(#rparen); i += 1;
      } else if (c == 'x') { tokens.add(#var_x);  i += 1;
      } else if (c == 'y') { tokens.add(#var_y);  i += 1;
      } else if (isDigit(c) or c == '.') {
        var numStr = "";
        var dotSeen = false;
        label numLoop while (i < chars.size()) {
          let nc = chars[i];
          if (isDigit(nc)) {
            numStr #= Text.fromChar(nc);
            i += 1;
          } else if (nc == '.' and not dotSeen) {
            numStr #= ".";
            dotSeen := true;
            i += 1;
          } else {
            break numLoop;
          };
        };
        switch (parseFloatStr(numStr)) {
          case (?v) { tokens.add(#num(v)) };
          case null { return #err("Invalid number: " # numStr) };
        };
      } else {
        return #err("Unexpected character: " # Text.fromChar(c));
      };
    };
    #ok(tokens.toArray())
  };

  // ---------------------------------------------------------------------------
  // Recursive-descent evaluator
  //
  // Grammar:
  //   expr   = term  (('+' | '-') term)*
  //   term   = power (('*' | '/') power)*
  //   power  = unary ('^' power)?          -- right-associative
  //   unary  = '-' unary | atom
  //   atom   = number | 'x' | 'y' | '(' expr ')'
  //
  // All parse functions return (#ok Float, newPos) or (#err Text).
  // We pass token array + position by threading pos through each call.
  // ---------------------------------------------------------------------------

  type ParseState = { toks : [Token]; var pos : Nat };

  func peekAt(st : ParseState) : ?Token {
    if (st.pos < st.toks.size()) ?st.toks[st.pos] else null
  };

  func consumeAt(st : ParseState) : Token {
    let t = st.toks[st.pos];
    st.pos += 1;
    t
  };

  // parseAtom needs to call parseExpr for parenthesised sub-expressions.
  // Since Motoko allows mutual recursion between module-level functions,
  // we implement each parser as a top-level func that takes (st, xVal, yVal).

  func parseAtom(st : ParseState, xVal : Float, yVal : Float) : PR {
    switch (peekAt(st)) {
      case (?(#num(v))) { ignore consumeAt(st); #ok(v) };
      case (?(#var_x))  { ignore consumeAt(st); #ok(xVal) };
      case (?(#var_y))  { ignore consumeAt(st); #ok(yVal) };
      case (?(#lparen)) {
        ignore consumeAt(st);
        switch (parseExpr(st, xVal, yVal)) {
          case (#err(e)) { #err(e) };
          case (#ok(v))  {
            switch (peekAt(st)) {
              case (?(#rparen)) { ignore consumeAt(st); #ok(v) };
              case _ { #err("Expected closing parenthesis") };
            };
          };
        };
      };
      case _ { #err("Unexpected token in expression") };
    };
  };

  func parseUnary(st : ParseState, xVal : Float, yVal : Float) : PR {
    switch (peekAt(st)) {
      case (?(#minus)) {
        ignore consumeAt(st);
        switch (parseUnary(st, xVal, yVal)) {
          case (#ok(v))  { #ok(-v) };
          case (#err(e)) { #err(e) };
        };
      };
      case _ { parseAtom(st, xVal, yVal) };
    };
  };

  func parsePower(st : ParseState, xVal : Float, yVal : Float) : PR {
    switch (parseUnary(st, xVal, yVal)) {
      case (#err(e)) { #err(e) };
      case (#ok(base)) {
        switch (peekAt(st)) {
          case (?(#caret)) {
            ignore consumeAt(st);
            switch (parsePower(st, xVal, yVal)) {  // right-associative
              case (#err(e)) { #err(e) };
              case (#ok(exp)) { #ok(Float.pow(base, exp)) };
            };
          };
          case _ { #ok(base) };
        };
      };
    };
  };

  func parseTerm(st : ParseState, xVal : Float, yVal : Float) : PR {
    switch (parsePower(st, xVal, yVal)) {
      case (#err(e)) { #err(e) };
      case (#ok(left)) {
        var acc = left;
        var errMsg : ?Text = null;
        label termLoop loop {
          switch (peekAt(st)) {
            case (?(#star)) {
              ignore consumeAt(st);
              switch (parsePower(st, xVal, yVal)) {
                case (#err(e)) { errMsg := ?e; break termLoop };
                case (#ok(r))  { acc := acc * r };
              };
            };
            case (?(#slash)) {
              ignore consumeAt(st);
              switch (parsePower(st, xVal, yVal)) {
                case (#err(e)) { errMsg := ?e; break termLoop };
                case (#ok(r))  {
                  if (r == 0.0) { errMsg := ?"Division by zero"; break termLoop }
                  else { acc := acc / r };
                };
              };
            };
            case _ { break termLoop };
          };
        };
        switch (errMsg) {
          case (?e) { #err(e) };
          case null { #ok(acc) };
        };
      };
    };
  };

  func parseExpr(st : ParseState, xVal : Float, yVal : Float) : PR {
    switch (parseTerm(st, xVal, yVal)) {
      case (#err(e)) { #err(e) };
      case (#ok(left)) {
        var acc = left;
        var errMsg : ?Text = null;
        label exprLoop loop {
          switch (peekAt(st)) {
            case (?(#plus)) {
              ignore consumeAt(st);
              switch (parseTerm(st, xVal, yVal)) {
                case (#err(e)) { errMsg := ?e; break exprLoop };
                case (#ok(r))  { acc := acc + r };
              };
            };
            case (?(#minus)) {
              ignore consumeAt(st);
              switch (parseTerm(st, xVal, yVal)) {
                case (#err(e)) { errMsg := ?e; break exprLoop };
                case (#ok(r))  { acc := acc - r };
              };
            };
            case _ { break exprLoop };
          };
        };
        switch (errMsg) {
          case (?e) { #err(e) };
          case null { #ok(acc) };
        };
      };
    };
  };

  // ---------------------------------------------------------------------------
  // Public evaluate
  // ---------------------------------------------------------------------------

  /// Parses and evaluates f(x,y) expression string at given x and y values.
  public func evaluate(expr : Text, xVal : Float, yVal : Float) : {#ok : Float; #err : Text} {
    switch (tokenize(expr)) {
      case (#err(e)) { #err(e) };
      case (#ok(toks)) {
        let st : ParseState = { toks; var pos = 0 };
        let result = parseExpr(st, xVal, yVal);
        switch (result) {
          case (#err(e)) { #err(e) };
          case (#ok(v)) {
            if (st.pos < toks.size()) {
              #err("Unexpected token after expression")
            } else {
              #ok(v)
            };
          };
        };
      };
    };
  };

  // ---------------------------------------------------------------------------
  // Input validation
  // ---------------------------------------------------------------------------

  /// Validates Euler input parameters.
  public func validateInput(input : Types.EulerInput) : {#ok; #err : Text} {
    if (input.h <= 0.0) {
      return #err("Step size h must be greater than 0");
    };
    if (input.n < 1 or input.n > 1000) {
      return #err("Number of iterations n must be between 1 and 1000");
    };
    switch (evaluate(input.f, input.x0, input.y0)) {
      case (#err(e)) { #err("Invalid expression: " # e) };
      case (#ok(_))  { #ok };
    };
  };

  // ---------------------------------------------------------------------------
  // Euler's Method solver
  // ---------------------------------------------------------------------------

  /// Runs Euler's Method for the given input.
  /// Returns an array of Steps (length = n+1, including the initial condition).
  public func solve(input : Types.EulerInput) : Types.EulerResult {
    switch (validateInput(input)) {
      case (#err(e)) { return #err(e) };
      case (#ok) {};
    };

    let steps = List.empty<Types.Step>();
    var x = input.x0;
    var y = input.y0;

    // Step 0 — initial condition
    steps.add({ iteration = 0; x; y });

    var i = 1;
    while (i <= input.n) {
      switch (evaluate(input.f, x, y)) {
        case (#err(e)) { return #err("Evaluation error at step " # i.toText() # ": " # e) };
        case (#ok(fVal)) {
          y := y + input.h * fVal;
          x := x + input.h;
          steps.add({ iteration = i; x; y });
        };
      };
      i += 1;
    };

    #ok(steps.toArray())
  };
};
