# Lab 10: Software Testing – White-Box

**Student Name:** [Your Name]  
**Student ID:** [Your Student ID]  
**Course:** [Course Name & Code]  
**Instructor:** [Instructor Name]  
**Date:** [Submission Date]  

---

## 1. Objective

The objective of this lab is to learn white-box testing techniques by analyzing the internal logic of a JavaScript function. We draw a Control Flow Graph (CFG), calculate its Cyclomatic Complexity, and identify all independent paths. Finally, we write Jest unit tests to cover every path and achieve 100% branch coverage.

---

## 2. Code

**GitHub Repository Link:** [Insert GitHub Link Here]

### `checkGrade.js`

```javascript
function checkGrade(score) {
  if (typeof score !== "number" || score < 0 || score > 100) {
    return "Invalid Score";
  }

  if (score >= 80) {
    return "A";
  } else if (score >= 60) {
    return "B";
  } else if (score >= 40) {
    return "C";
  } else {
    return "F";
  }
}

module.exports = checkGrade;
```

### `checkGrade.test.js`

```javascript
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
```

---

## 3. Control Flow Graph

```mermaid
flowchart TD
    1(["1. Start"]) --> 2{"2. typeof score !== 'number'"}
    2 -->|True| 5["5. return 'Invalid Score'"]
    2 -->|False| 3{"3. score < 0"}
    3 -->|True| 5
    3 -->|False| 4{"4. score > 100"}
    4 -->|True| 5
    4 -->|False| 6{"6. score >= 80"}
    5 --> 13(["13. End"])
    6 -->|True| 7["7. return 'A'"]
    6 -->|False| 8{"8. score >= 60"}
    7 --> 13
    8 -->|True| 9["9. return 'B'"]
    8 -->|False| 10{"10. score >= 40"}
    9 --> 13
    10 -->|True| 11["11. return 'C'"]
    10 -->|False| 12["12. return 'F'"]
    11 --> 13
    12 --> 13
```

### Node Descriptions

| Node Number | Statement / Action |
| :---: | :--- |
| **1** | Start of `checkGrade(score)` |
| **2** | Condition: `typeof score !== "number"` |
| **3** | Condition: `score < 0` |
| **4** | Condition: `score > 100` |
| **5** | `return "Invalid Score"` |
| **6** | Condition: `score >= 80` |
| **7** | `return "A"` |
| **8** | Condition: `score >= 60` |
| **9** | `return "B"` |
| **10** | Condition: `score >= 40` |
| **11** | `return "C"` |
| **12** | `return "F"` |
| **13** | End of function |

[Insert screenshot here]

---

## 4. Cyclomatic Complexity

Cyclomatic Complexity `V(G)` measures the number of linearly independent paths through the program.

### Formula Calculation

```text
V(G) = E - N + 2
V(G) = 18 - 13 + 2 = 7
```

Where:
- **N (Nodes) = 13** (Nodes 1 through 13)
- **E (Edges) = 18**

### List of Edges (E = 18)

1. `1 -> 2`
2. `2 -> 5` (True)
3. `2 -> 3` (False)
4. `3 -> 5` (True)
5. `3 -> 4` (False)
6. `4 -> 5` (True)
7. `4 -> 6` (False)
8. `5 -> 13`
9. `6 -> 7` (True)
10. `6 -> 8` (False)
11. `7 -> 13`
12. `8 -> 9` (True)
13. `8 -> 10` (False)
14. `9 -> 13`
15. `10 -> 11` (True)
16. `10 -> 12` (False)
17. `11 -> 13`
18. `12 -> 13`

### Predicate Node Verification

- Predicate nodes (diamonds): Nodes 2, 3, 4, 6, 8, and 10 (6 predicate nodes total).
- Check: **6 predicate nodes + 1 = 7**.

**Note:** If the compound `||` condition (`typeof score !== "number" || score < 0 || score > 100`) is counted as a single decision node instead of three separate conditions, there would be 4 predicate nodes, giving `V(G) = 4 + 1 = 5`.

---

## 5. Independent Paths

| Path | Node Route | Condition Outcome | Test Input | Expected Output |
| :---: | :--- | :--- | :---: | :---: |
| **P1** | `1 -> 2 -> 5 -> 13` | `2: True` | `"abc"` | `"Invalid Score"` |
| **P2** | `1 -> 2 -> 3 -> 5 -> 13` | `2: False, 3: True` | `-5` | `"Invalid Score"` |
| **P3** | `1 -> 2 -> 3 -> 4 -> 5 -> 13` | `2: False, 3: False, 4: True` | `105` | `"Invalid Score"` |
| **P4** | `1 -> 2 -> 3 -> 4 -> 6 -> 7 -> 13` | `2: False, 3: False, 4: False, 6: True` | `85` | `"A"` |
| **P5** | `1 -> 2 -> 3 -> 4 -> 6 -> 8 -> 9 -> 13` | `2: False, 3: False, 4: False, 6: False, 8: True` | `70` | `"B"` |
| **P6** | `1 -> 2 -> 3 -> 4 -> 6 -> 8 -> 10 -> 11 -> 13` | `2: False, 3: False, 4: False, 6: False, 8: False, 10: True` | `50` | `"C"` |
| **P7** | `1 -> 2 -> 3 -> 4 -> 6 -> 8 -> 10 -> 12 -> 13` | `2: False, 3: False, 4: False, 6: False, 8: False, 10: False` | `20` | `"F"` |

---

## 6. Test Results

### Terminal Output (`npm test`)

```text
> lab10-whitebox@1.0.0 test
> jest

PASS ./checkGrade.test.js
  checkGrade - White-Box Testing (Independent Paths)
    ✓ P1: returns 'Invalid Score' when score is not a number (typeof fails) (1 ms)
    ✓ P2: returns 'Invalid Score' when score is less than 0 (1 ms)
    ✓ P3: returns 'Invalid Score' when score is greater than 100
    ✓ P4: returns 'A' when score is 85
    ✓ P5: returns 'B' when score is 70
    ✓ P6: returns 'C' when score is 50
    ✓ P7: returns 'F' when score is 20
  checkGrade - Boundary Value Tests
    ✓ boundary: 0 returns 'F' (1 ms)
    ✓ boundary: 40 returns 'C'
    ✓ boundary: 60 returns 'B'
    ✓ boundary: 80 returns 'A'
    ✓ boundary: 100 returns 'A'

Test Suites: 1 passed, 1 total
Tests:       12 passed, 12 total
Snapshots:   0 total
Time:        0.258 s
Ran all test suites.
```

### Coverage Report (`npx jest --coverage`)

```text
---------------|---------|----------|---------|---------|-------------------
File           | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
---------------|---------|----------|---------|---------|-------------------
All files      |     100 |      100 |     100 |     100 |                   
 checkGrade.js |     100 |      100 |     100 |     100 |                   
---------------|---------|----------|---------|---------|-------------------
Test Suites: 1 passed, 1 total
Tests:       12 passed, 12 total
Snapshots:   0 total
Time:        0.21 s, estimated 1 s
Ran all test suites.
```

**Summary:** 12 tests passed (7 independent path tests + 5 boundary tests), achieving 100% statement, branch, function, and line coverage.

[Insert screenshot here]

---

## 7. Conclusion

In this lab, we practiced white-box testing on the `checkGrade` function using Jest. By drawing the Control Flow Graph and calculating the Cyclomatic Complexity (`V(G) = 7`), we found the exact number of independent paths needed to test every decision in the code. Writing one unit test for each path along with boundary tests ensured that all branches were executed. As a result, all 12 tests passed with 100% branch coverage.
