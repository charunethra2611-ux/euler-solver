module {
  /// A single step in the Euler's Method computation
  public type Step = {
    iteration : Nat;
    x : Float;
    y : Float;
  };

  /// Input parameters for the Euler's Method solver
  public type EulerInput = {
    f : Text;   // Function expression f(x,y) as a string
    x0 : Float; // Initial x value
    y0 : Float; // Initial y value
    h : Float;  // Step size (must be > 0)
    n : Nat;    // Number of iterations (1..1000)
  };

  /// Result of running Euler's Method — either success or an error message
  public type EulerResult = {
    #ok : [Step];
    #err : Text;
  };
};
