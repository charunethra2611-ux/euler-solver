import Types "../types/euler";
import EulerLib "../lib/euler";

/// Public API mixin for the Euler's Method solver.
/// No actor state is required — all computation is stateless.
mixin () {
  /// Solve a first-order ODE using Euler's Method.
  ///
  /// Parameters:
  ///   f  — expression string for f(x,y), e.g. "x + y" or "x*y - 2"
  ///   x0 — initial x value
  ///   y0 — initial y value
  ///   h  — step size (must be > 0)
  ///   n  — number of iterations (1..1000)
  ///
  /// Returns: #ok([Step]) with n+1 steps, or #err(message) on failure.
  public query func solveEuler(f : Text, x0 : Float, y0 : Float, h : Float, n : Nat) : async Types.EulerResult {
    EulerLib.solve({ f; x0; y0; h; n })
  };
};
