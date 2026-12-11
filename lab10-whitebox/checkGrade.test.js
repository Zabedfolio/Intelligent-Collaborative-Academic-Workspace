const checkGrade = require("./checkGrade");

describe("checkGrade - White-Box Testing (Independent Paths)", () => {
  // P1: 1 -> 2(T) -> 5 -> 13
  test("P1: returns 'Invalid Score' when score is not a number (typeof fails)", () => {
    expect(checkGrade("abc")).toBe("Invalid Score");
  });

  // P2: 1 -> 2(F) -> 3(T) -> 5 -> 13
  test("P2: returns 'Invalid Score' when score is less than 0", () => {
    expect(checkGrade(-5)).toBe("Invalid Score");
  });

  // P3: 1 -> 2(F) -> 3(F) -> 4(T) -> 5 -> 13
  test("P3: returns 'Invalid Score' when score is greater than 100", () => {
    expect(checkGrade(105)).toBe("Invalid Score");
  });

  // P4: 1 -> 2(F) -> 3(F) -> 4(F) -> 6(T) -> 7 -> 13
  test("P4: returns 'A' when score is 85", () => {
    expect(checkGrade(85)).toBe("A");
  });

  // P5: 1 -> 2(F) -> 3(F) -> 4(F) -> 6(F) -> 8(T) -> 9 -> 13
  test("P5: returns 'B' when score is 70", () => {
    expect(checkGrade(70)).toBe("B");
  });

  // P6: 1 -> 2(F) -> 3(F) -> 4(F) -> 6(F) -> 8(F) -> 10(T) -> 11 -> 13
  test("P6: returns 'C' when score is 50", () => {
    expect(checkGrade(50)).toBe("C");
  });

  // P7: 1 -> 2(F) -> 3(F) -> 4(F) -> 6(F) -> 8(F) -> 10(F) -> 12 -> 13
  test("P7: returns 'F' when score is 20", () => {
    expect(checkGrade(20)).toBe("F");
  });
});

describe("checkGrade - Boundary Value Tests", () => {
  test("boundary: 0 returns 'F'", () => {
    expect(checkGrade(0)).toBe("F");
  });

  test("boundary: 40 returns 'C'", () => {
    expect(checkGrade(40)).toBe("C");
  });

  test("boundary: 60 returns 'B'", () => {
    expect(checkGrade(60)).toBe("B");
  });

  test("boundary: 80 returns 'A'", () => {
    expect(checkGrade(80)).toBe("A");
  });

  test("boundary: 100 returns 'A'", () => {
    expect(checkGrade(100)).toBe("A");
  });
});
